"use server";

import { cookies } from "next/headers";
import { Types } from "mongoose";
import { connectMongo } from "@/lib/mongodb";
import { Cart, Product } from "@/models";
import { revalidatePath } from "next/cache";

const CART_COOKIE = "fs_cart_id";
const CART_MAX_AGE = 60 * 60 * 24 * 30;

async function getOrCreateCartId() {
  const jar = await cookies();
  let id = jar.get(CART_COOKIE)?.value;
  if (id && Types.ObjectId.isValid(id)) return id;

  await connectMongo();
  const cart = await Cart.create({ items: [] });
  id = String(cart._id);
  jar.set(CART_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: CART_MAX_AGE,
  });
  return id;
}

export async function getCart() {
  await connectMongo();
  const jar = await cookies();
  const id = jar.get(CART_COOKIE)?.value;
  if (!id || !Types.ObjectId.isValid(id)) {
    return { id: null, items: [], subtotalPaise: 0, promoCode: null as string | null };
  }

  const cart = await Cart.findById(id).lean();
  if (!cart) {
    return { id: null, items: [], subtotalPaise: 0, promoCode: null };
  }

  const productIds = cart.items.map((i: { productId: unknown }) => i.productId);
  const products = (await Product.find({
    _id: { $in: productIds },
  }).lean()) as Array<{
    _id: unknown;
    title: string;
    slug: string;
    images: Array<{ url?: string }>;
    variants: Array<{
      _id?: unknown;
      title: string;
      pricePaise: number;
      quantity: number;
      reserved: number;
    }>;
  }>;
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const items = cart.items
    .map((item: {
      _id: unknown;
      productId: unknown;
      variantId: unknown;
      quantity: number;
    }) => {
      const product = byId.get(String(item.productId));
      if (!product) return null;
      const variant = product.variants?.find(
        (v) => String(v._id) === String(item.variantId),
      );
      if (!variant) return null;
      return {
        id: String(item._id),
        productId: String(item.productId),
        variantId: String(item.variantId),
        quantity: item.quantity,
        title: product.title,
        slug: product.slug,
        variantTitle: variant.title,
        pricePaise: variant.pricePaise,
        imageUrl: product.images[0]?.url ?? null,
        lineTotalPaise: variant.pricePaise * item.quantity,
        available: variant.quantity - variant.reserved,
      };
    })
    .filter(Boolean);

  const subtotalPaise = items.reduce(
    (sum, i) => sum + (i?.lineTotalPaise ?? 0),
    0,
  );

  return {
    id: String(cart._id),
    items,
    subtotalPaise,
    promoCode: cart.promoCode ?? null,
  };
}

export async function addToCart(input: {
  productId: string;
  variantId: string;
  quantity?: number;
}) {
  await connectMongo();
  const qty = input.quantity ?? 1;
  const product = await Product.findById(input.productId);
  if (!product || product.status !== "ACTIVE") {
    return { ok: false as const, error: "Product not found" };
  }
  const variant = product.variants.id(input.variantId);
  if (!variant) return { ok: false as const, error: "Variant not found" };
  if (variant.quantity - variant.reserved < qty) {
    return { ok: false as const, error: "Insufficient stock" };
  }

  const cartId = await getOrCreateCartId();
  const cart = await Cart.findById(cartId);
  if (!cart) return { ok: false as const, error: "Cart missing" };

  const existing = cart.items.find(
    (i) =>
      String(i.productId) === input.productId &&
      String(i.variantId) === input.variantId,
  );
  if (existing) existing.quantity += qty;
  else {
    cart.items.push({
      productId: new Types.ObjectId(input.productId),
      variantId: new Types.ObjectId(input.variantId),
      quantity: qty,
    });
  }
  await cart.save();
  revalidatePath("/cart");
  return { ok: true as const };
}

export async function updateCartQty(itemId: string, quantity: number) {
  await connectMongo();
  const cartId = await getOrCreateCartId();
  const cart = await Cart.findById(cartId);
  if (!cart) return { ok: false as const, error: "Cart missing" };
  const item = cart.items.id(itemId);
  if (!item) return { ok: false as const, error: "Item missing" };
  if (quantity <= 0) {
    item.deleteOne();
  } else {
    item.quantity = quantity;
  }
  await cart.save();
  revalidatePath("/cart");
  return { ok: true as const };
}

export async function removeCartItem(itemId: string) {
  return updateCartQty(itemId, 0);
}

export async function applyPromoToCart(code: string) {
  await connectMongo();
  const cartId = await getOrCreateCartId();
  const cart = await Cart.findById(cartId);
  if (!cart) return { ok: false as const, error: "Cart missing" };
  cart.promoCode = code.toUpperCase();
  await cart.save();
  revalidatePath("/cart");
  revalidatePath("/checkout");
  return { ok: true as const };
}

export async function mergeCartOnLogin(userId: string) {
  await connectMongo();
  const jar = await cookies();
  const guestId = jar.get(CART_COOKIE)?.value;
  const userCart = await Cart.findOne({ userId });
  if (!guestId || !Types.ObjectId.isValid(guestId)) {
    if (!userCart) {
      const created = await Cart.create({ userId, items: [] });
      jar.set(CART_COOKIE, String(created._id), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: CART_MAX_AGE,
      });
    } else {
      jar.set(CART_COOKIE, String(userCart._id), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: CART_MAX_AGE,
      });
    }
    return;
  }

  const guestCart = await Cart.findById(guestId);
  if (!guestCart) return;

  if (!userCart) {
    guestCart.userId = new Types.ObjectId(userId);
    await guestCart.save();
    return;
  }

  for (const g of guestCart.items) {
    const existing = userCart.items.find(
      (i) =>
        String(i.productId) === String(g.productId) &&
        String(i.variantId) === String(g.variantId),
    );
    if (existing) existing.quantity += g.quantity;
    else userCart.items.push(g);
  }
  await userCart.save();
  await Cart.findByIdAndDelete(guestId);
  jar.set(CART_COOKIE, String(userCart._id), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: CART_MAX_AGE,
  });
}
