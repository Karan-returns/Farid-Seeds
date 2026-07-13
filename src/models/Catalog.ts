import { Schema, models, model } from "mongoose";

export const CategoryType = [
  "PLANT",
  "SEED",
  "POT",
  "CARE",
  "BUNDLE",
  "GIFT",
] as const;

export const ProductStatus = ["DRAFT", "ACTIVE", "ARCHIVED"] as const;

const CategorySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    parentId: { type: Schema.Types.ObjectId, ref: "Category", default: null },
    type: { type: String, enum: CategoryType, required: true },
    description: String,
    imageUrl: String,
    sortOrder: { type: Number, default: 0 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const ProductImageSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: String,
    alt: { type: String, default: "" },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false },
);

const ProductVariantSchema = new Schema(
  {
    sku: { type: String, required: true },
    title: { type: String, required: true },
    pricePaise: { type: Number, required: true },
    compareAtPaise: Number,
    weightGrams: Number,
    options: { type: Schema.Types.Mixed, default: {} },
    quantity: { type: Number, default: 0 },
    reserved: { type: Number, default: 0 },
  },
  { _id: true },
);

const ProductSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    status: { type: String, enum: ProductStatus, default: "DRAFT", index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    tags: [{ type: String }],
    collections: [{ type: String }],
    seoTitle: String,
    seoDescription: String,
    attributes: {
      light: String,
      water: String,
      petFriendly: Boolean,
      maintenance: String,
      location: String,
    },
    images: [ProductImageSchema],
    variants: [ProductVariantSchema],
    featured: { type: Boolean, default: false },
    bestseller: { type: Boolean, default: false },
    searchText: { type: String, index: "text" },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

ProductSchema.pre("save", function () {
  this.searchText = [
    this.title,
    this.description,
    ...(this.tags ?? []),
    ...(this.collections ?? []),
  ]
    .filter(Boolean)
    .join(" ");
});

export type CategoryDocument = any;
export type ProductDocument = any;
export const Category = (models.Category ??
  model("Category", CategorySchema)) as any;
export const Product = (models.Product ??
  model("Product", ProductSchema)) as any;
