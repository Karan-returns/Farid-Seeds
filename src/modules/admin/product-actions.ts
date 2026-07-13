"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Types } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { Category, Product } from "@/models";
import { slugify } from "@/lib/utils";

const productSchema = z.object({
  title: z.string().min(2, "Please enter a product name"),
  description: z.string().default(""),
  categoryId: z.string().min(1, "Please choose a category"),
  priceRupees: z.coerce.number().min(1, "Price must be at least ₹1"),
  compareAtRupees: z.coerce.number().optional().nullable(),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  imageUrl: z.string().optional().nullable(),
  tags: z.string().optional().nullable(),
  light: z.string().optional().nullable(),
  water: z.string().optional().nullable(),
  petFriendly: z.enum(["yes", "no", ""]).optional(),
  maintenance: z.string().optional().nullable(),
  featured: z.boolean().optional(),
  bestseller: z.boolean().optional(),
});

async function ensureAdmin() {
  const session = await requireAdmin();
  if (!session) return null;
  return session;
}

function uniqueSlug(base: string) {
  return `${slugify(base)}-${Date.now().toString(36).slice(-4)}`;
}

export async function listAdminCategories() {
  const session = await ensureAdmin();
  if (!session) return [];
  await connectMongo();
  return Category.find({ deletedAt: null }).sort({ type: 1, name: 1 }).lean();
}

export async function getAdminProduct(id: string) {
  const session = await ensureAdmin();
  if (!session) return null;
  await connectMongo();
  if (!Types.ObjectId.isValid(id)) return null;
  return Product.findById(id).lean();
}

export async function saveProduct(
  id: string | null,
  raw: z.infer<typeof productSchema>,
) {
  const session = await ensureAdmin();
  if (!session) {
    return { ok: false as const, error: "Please sign in as admin first" };
  }
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Please check the form",
    };
  }
  const data = parsed.data;
  await connectMongo();

  const category = await Category.findById(data.categoryId);
  if (!category) {
    return { ok: false as const, error: "Category not found" };
  }

  const pricePaise = Math.round(data.priceRupees * 100);
  const compareAtPaise =
    data.compareAtRupees && data.compareAtRupees > 0
      ? Math.round(data.compareAtRupees * 100)
      : undefined;

  const tags = (data.tags ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const images = data.imageUrl
    ? [{ url: data.imageUrl, alt: data.title }]
    : [];

  const variant = {
    sku: `SKU-${slugify(data.title).slice(0, 12).toUpperCase() || "ITEM"}`,
    title: "Default",
    pricePaise,
    compareAtPaise,
    quantity: data.stock,
    reserved: 0,
  };

  const payload = {
    title: data.title,
    description: data.description,
    categoryId: category._id,
    status: data.status,
    tags,
    images,
    featured: Boolean(data.featured),
    bestseller: Boolean(data.bestseller),
    attributes: {
      light: data.light || undefined,
      water: data.water || undefined,
      maintenance: data.maintenance || undefined,
      petFriendly:
        data.petFriendly === "yes"
          ? true
          : data.petFriendly === "no"
            ? false
            : undefined,
    },
  };

  if (id) {
    const existing = await Product.findById(id);
    if (!existing) return { ok: false as const, error: "Product not found" };
    const first = existing.variants[0];
    if (first) {
      first.pricePaise = pricePaise;
      first.compareAtPaise = compareAtPaise;
      first.quantity = data.stock;
      first.title = "Default";
    } else {
      existing.variants.push(variant);
    }
    Object.assign(existing, payload);
    await existing.save();
    revalidatePath("/admin/products");
    revalidatePath(`/products/${existing.slug}`);
    revalidatePath("/");
    return { ok: true as const, id: String(existing._id) };
  }

  const product = await Product.create({
    ...payload,
    slug: uniqueSlug(data.title),
    variants: [variant],
    collections: [],
  });
  revalidatePath("/admin/products");
  revalidatePath("/");
  return { ok: true as const, id: String(product._id) };
}

export async function deleteProduct(id: string) {
  const session = await ensureAdmin();
  if (!session) return { ok: false as const };
  await connectMongo();
  await Product.findByIdAndUpdate(id, {
    deletedAt: new Date(),
    status: "ARCHIVED",
  });
  revalidatePath("/admin/products");
  revalidatePath("/");
  return { ok: true as const };
}

export async function setProductLive(id: string, live: boolean) {
  const session = await ensureAdmin();
  if (!session) return { ok: false as const };
  await connectMongo();
  await Product.findByIdAndUpdate(id, {
    status: live ? "ACTIVE" : "DRAFT",
  });
  revalidatePath("/admin/products");
  revalidatePath("/");
  return { ok: true as const };
}
