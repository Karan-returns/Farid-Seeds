import crypto from "crypto";
import Razorpay from "razorpay";
import { connectMongo } from "@/lib/mongodb";
import { getEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import {
  Cart,
  Order,
  Payment,
  Product,
  GiftCard,
  WebhookEvent,
} from "@/models";
import { calculatePricing } from "@/modules/promotions/pricing";
import { getCart } from "@/modules/cart/actions";
import { Types } from "mongoose";

function getRazorpay() {
  const env = getEnv();
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) return null;
  return new Razorpay({
    key_id: env.RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET,
  });
}

function orderNumber() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `FS-${stamp}-${rand}`;
}

export type CheckoutInput = {
  name: string;
  email?: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  promoCode?: string;
  giftCardCode?: string;
  userId?: string | null;
};

export async function createCheckout(input: CheckoutInput) {
  await connectMongo();
  const env = getEnv();
  const cart = await getCart();
  if (!cart.items.length) {
    return { ok: false as const, error: "Cart is empty" };
  }

  const pricing = await calculatePricing({
    subtotalPaise: cart.subtotalPaise,
    promoCode: input.promoCode ?? cart.promoCode,
    giftCardCode: input.giftCardCode,
    freeShipAbovePaise: env.FREE_SHIP_ABOVE_PAISE,
  });

  if (pricing.errors.length && (input.promoCode || input.giftCardCode)) {
    return { ok: false as const, error: pricing.errors[0] };
  }

  // Reserve stock
  for (const item of cart.items) {
    if (!item) continue;
    const product = await Product.findById(item.productId);
    const variant = product?.variants.id(item.variantId);
    if (!product || !variant) {
      return { ok: false as const, error: `Missing product ${item.title}` };
    }
    if (variant.quantity - variant.reserved < item.quantity) {
      return { ok: false as const, error: `Insufficient stock for ${item.title}` };
    }
    variant.reserved += item.quantity;
    await product.save();
  }

  const order = await Order.create({
    number: orderNumber(),
    userId: input.userId ? new Types.ObjectId(input.userId) : null,
    email: input.email,
    phone: input.phone,
    status: "PENDING",
    items: cart.items.map((i) => ({
      productId: i!.productId,
      variantId: i!.variantId,
      title: i!.title,
      variantTitle: i!.variantTitle,
      quantity: i!.quantity,
      unitPricePaise: i!.pricePaise,
      imageUrl: i!.imageUrl,
    })),
    subtotalPaise: pricing.subtotalPaise,
    discountPaise: pricing.discountPaise,
    shippingPaise: pricing.shippingPaise,
    totalPaise: pricing.totalPaise,
    promoCode: pricing.promoApplied,
    giftCardCode: input.giftCardCode?.toUpperCase(),
    giftCardAppliedPaise: pricing.giftCardAppliedPaise,
    shippingAddress: {
      name: input.name,
      phone: input.phone,
      line1: input.line1,
      line2: input.line2,
      city: input.city,
      state: input.state,
      pincode: input.pincode,
    },
  });

  const payment = await Payment.create({
    orderId: order._id,
    status: "CREATED",
    amountPaise: pricing.totalPaise,
  });

  // Zero-total (fully gift-card covered)
  if (pricing.totalPaise === 0) {
    await markOrderPaid(String(order._id), {
      razorpayPaymentId: "giftcard",
      razorpayOrderId: "giftcard",
    });
    return {
      ok: true as const,
      orderId: String(order._id),
      orderNumber: order.number,
      amountPaise: 0,
      razorpayOrderId: null,
      keyId: null,
      paid: true as const,
    };
  }

  const razorpay = getRazorpay();
  if (!razorpay || env.RAZORPAY_KEY_ID?.includes("placeholder")) {
    // Dev mock: create local razorpay order id
    const mockId = `order_mock_${order.number}`;
    payment.razorpayOrderId = mockId;
    await payment.save();
    return {
      ok: true as const,
      orderId: String(order._id),
      orderNumber: order.number,
      amountPaise: pricing.totalPaise,
      razorpayOrderId: mockId,
      keyId: env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "rzp_test_placeholder",
      paid: false as const,
      mock: true as const,
    };
  }

  const rpOrder = await razorpay.orders.create({
    amount: pricing.totalPaise,
    currency: "INR",
    receipt: order.number,
    notes: { orderId: String(order._id) },
  });

  payment.razorpayOrderId = rpOrder.id;
  await payment.save();

  return {
    ok: true as const,
    orderId: String(order._id),
    orderNumber: order.number,
    amountPaise: pricing.totalPaise,
    razorpayOrderId: rpOrder.id,
    keyId: env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? env.RAZORPAY_KEY_ID,
    paid: false as const,
  };
}

export async function markOrderPaid(
  orderId: string,
  meta: { razorpayPaymentId?: string; razorpayOrderId?: string },
) {
  await connectMongo();
  const order = await Order.findById(orderId);
  if (!order) return;
  if (order.status === "PAID") return;

  order.status = "PAID";
  await order.save();

  await Payment.findOneAndUpdate(
    { orderId: order._id },
    {
      status: "CAPTURED",
      razorpayPaymentId: meta.razorpayPaymentId,
      razorpayOrderId: meta.razorpayOrderId,
    },
  );

  // Confirm reservation → decrement quantity
  for (const item of order.items) {
    const product = await Product.findById(item.productId);
    const variant = product?.variants.id(item.variantId);
    if (!variant) continue;
    variant.reserved = Math.max(0, variant.reserved - (item.quantity ?? 0));
    variant.quantity = Math.max(0, variant.quantity - (item.quantity ?? 0));
    await product!.save();
  }

  if (order.giftCardCode && order.giftCardAppliedPaise) {
    const card = await GiftCard.findOne({ code: order.giftCardCode });
    if (card) {
      card.balancePaise = Math.max(
        0,
        card.balancePaise - order.giftCardAppliedPaise,
      );
      if (card.balancePaise === 0) card.status = "REDEEMED";
      await card.save();
    }
  }

  // Clear cart cookie cart if present
  if (order.userId) {
    await Cart.findOneAndUpdate({ userId: order.userId }, { items: [] });
  }
}

export async function verifyAndCapturePayment(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) {
  await connectMongo();
  const env = getEnv();
  const body = `${input.razorpayOrderId}|${input.razorpayPaymentId}`;
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET ?? "")
    .update(body)
    .digest("hex");

  const isMock = input.razorpayOrderId.startsWith("order_mock_");
  if (!isMock && expected !== input.razorpaySignature) {
    return { ok: false as const, error: "Invalid payment signature" };
  }

  const payment = await Payment.findOne({
    razorpayOrderId: input.razorpayOrderId,
  });
  if (!payment) return { ok: false as const, error: "Payment not found" };

  payment.razorpayPaymentId = input.razorpayPaymentId;
  payment.razorpaySignature = input.razorpaySignature;
  await payment.save();

  await markOrderPaid(String(payment.orderId), {
    razorpayPaymentId: input.razorpayPaymentId,
    razorpayOrderId: input.razorpayOrderId,
  });

  const order = await Order.findById(payment.orderId).lean();
  return {
    ok: true as const,
    orderNumber: order?.number,
    orderId: String(payment.orderId),
  };
}

export async function handleRazorpayWebhook(
  rawBody: string,
  signature: string | null,
) {
  await connectMongo();
  const env = getEnv();
  if (env.RAZORPAY_WEBHOOK_SECRET && signature) {
    const expected = crypto
      .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest("hex");
    if (expected !== signature) {
      logger.warn("Invalid Razorpay webhook signature");
      return { ok: false as const, error: "Invalid signature" };
    }
  }

  const payload = JSON.parse(rawBody) as {
    event: string;
    payload?: { payment?: { entity?: { id: string; order_id: string } } };
  };

  const eventId =
    payload.payload?.payment?.entity?.id && payload.event
      ? `${payload.event}:${payload.payload.payment.entity.id}`
      : `${payload.event}:${Date.now()}`;

  const existing = await WebhookEvent.findOne({ eventId });
  if (existing) return { ok: true as const, duplicate: true };

  await WebhookEvent.create({
    eventId,
    event: payload.event,
    payload,
  });

  if (payload.event === "payment.captured") {
    const entity = payload.payload?.payment?.entity;
    if (entity?.order_id) {
      const payment = await Payment.findOne({
        razorpayOrderId: entity.order_id,
      });
      if (payment) {
        await markOrderPaid(String(payment.orderId), {
          razorpayPaymentId: entity.id,
          razorpayOrderId: entity.order_id,
        });
      }
    }
  }

  return { ok: true as const };
}

export async function trackOrder(number: string, phone: string) {
  await connectMongo();
  const order = await Order.findOne({ number, phone }).lean();
  if (!order) return null;
  return order;
}

export async function releaseExpiredReservations(orderId: string) {
  await connectMongo();
  const order = await Order.findById(orderId);
  if (!order || order.status !== "PENDING") return;
  order.status = "FAILED";
  await order.save();
  for (const item of order.items) {
    const product = await Product.findById(item.productId);
    const variant = product?.variants.id(item.variantId);
    if (!variant) continue;
    variant.reserved = Math.max(0, variant.reserved - (item.quantity ?? 0));
    await product!.save();
  }
}
