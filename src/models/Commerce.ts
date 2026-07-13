import { Schema, models, model } from "mongoose";

const CartItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    variantId: { type: Schema.Types.ObjectId, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: true },
);

const CartSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    items: [CartItemSchema],
    promoCode: String,
  },
  { timestamps: true },
);

export const OrderStatus = [
  "PENDING",
  "PAID",
  "FULFILLING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "FAILED",
] as const;

export const PaymentStatus = [
  "CREATED",
  "AUTHORIZED",
  "CAPTURED",
  "FAILED",
  "REFUNDED",
] as const;

const OrderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    variantId: { type: Schema.Types.ObjectId, required: true },
    title: String,
    variantTitle: String,
    sku: String,
    quantity: Number,
    unitPricePaise: Number,
    imageUrl: String,
  },
  { _id: false },
);

const ShippingAddressSchema = new Schema(
  {
    name: String,
    phone: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    pincode: String,
  },
  { _id: false },
);

const OrderSchema = new Schema(
  {
    number: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    email: String,
    phone: String,
    status: { type: String, enum: OrderStatus, default: "PENDING", index: true },
    items: [OrderItemSchema],
    subtotalPaise: { type: Number, required: true },
    discountPaise: { type: Number, default: 0 },
    shippingPaise: { type: Number, default: 0 },
    totalPaise: { type: Number, required: true },
    promoCode: String,
    giftCardCode: String,
    giftCardAppliedPaise: { type: Number, default: 0 },
    shippingAddress: ShippingAddressSchema,
    notes: String,
  },
  { timestamps: true },
);

const PaymentSchema = new Schema(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      unique: true,
    },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: String,
    razorpaySignature: String,
    status: { type: String, enum: PaymentStatus, default: "CREATED" },
    amountPaise: { type: Number, required: true },
    raw: Schema.Types.Mixed,
  },
  { timestamps: true },
);

const WebhookEventSchema = new Schema(
  {
    eventId: { type: String, required: true, unique: true },
    event: String,
    payload: Schema.Types.Mixed,
  },
  { timestamps: true },
);

export type CartDocument = any;
export type OrderDocument = any;
export type PaymentDocument = any;
export const Cart = (models.Cart ?? model("Cart", CartSchema)) as any;
export const Order = (models.Order ?? model("Order", OrderSchema)) as any;
export const Payment = (models.Payment ??
  model("Payment", PaymentSchema)) as any;
export const WebhookEvent = (models.WebhookEvent ??
  model("WebhookEvent", WebhookEventSchema)) as any;
