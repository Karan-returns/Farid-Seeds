import { connectMongo } from "@/lib/mongodb";
import { Category, Product } from "@/models";

export type ProductListFilters = {
  type?: string;
  collection?: string;
  minPrice?: number;
  maxPrice?: number;
  petFriendly?: boolean;
  light?: string;
  q?: string;
  featured?: boolean;
  bestseller?: boolean;
  limit?: number;
  skip?: number;
};

export async function listCategories(type?: string) {
  await connectMongo();
  const filter: Record<string, unknown> = { deletedAt: null };
  if (type) filter.type = type.toUpperCase();
  return Category.find(filter).sort({ sortOrder: 1, name: 1 }).lean();
}

export async function getCategoryBySlug(slug: string) {
  await connectMongo();
  return Category.findOne({ slug, deletedAt: null }).lean();
}

export async function listProducts(filters: ProductListFilters = {}) {
  await connectMongo();
  const query: Record<string, unknown> = {
    status: "ACTIVE",
    deletedAt: null,
  };

  if (filters.type) {
    const cats = await Category.find({
      type: filters.type.toUpperCase(),
      deletedAt: null,
    })
      .select("_id")
      .lean();
    query.categoryId = { $in: cats.map((c) => c._id) };
  }

  if (filters.collection) {
    query.collections = filters.collection;
  }
  if (filters.featured) query.featured = true;
  if (filters.bestseller) query.bestseller = true;
  if (filters.petFriendly) query["attributes.petFriendly"] = true;
  if (filters.light) query["attributes.light"] = filters.light;
  if (filters.q) query.$text = { $search: filters.q };

  if (filters.minPrice != null || filters.maxPrice != null) {
    const price: Record<string, number> = {};
    if (filters.minPrice != null) price.$gte = filters.minPrice;
    if (filters.maxPrice != null) price.$lte = filters.maxPrice;
    query["variants.0.pricePaise"] = price;
  }

  const limit = filters.limit ?? 24;
  const skip = filters.skip ?? 0;

  const [items, total] = await Promise.all([
    Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Product.countDocuments(query),
  ]);

  return { items, total };
}

export async function getProductBySlug(slug: string) {
  await connectMongo();
  return Product.findOne({ slug, status: "ACTIVE", deletedAt: null }).lean();
}

export async function searchProducts(q: string, limit = 8) {
  await connectMongo();
  if (!q.trim()) return [];
  return Product.find({
    status: "ACTIVE",
    deletedAt: null,
    $or: [
      { title: { $regex: q, $options: "i" } },
      { tags: { $regex: q, $options: "i" } },
      { searchText: { $regex: q, $options: "i" } },
    ],
  })
    .limit(limit)
    .select("slug title images variants tags")
    .lean();
}

export function getPrimaryPrice(product: {
  variants?: Array<{ pricePaise: number; compareAtPaise?: number | null }>;
}) {
  const v = product.variants?.[0];
  return {
    pricePaise: v?.pricePaise ?? 0,
    compareAtPaise: v?.compareAtPaise ?? null,
  };
}
