import { Schema, models, model } from "mongoose";

export const PromoType = ["PERCENT", "FIXED", "FREE_SHIP"] as const;
export const LeadStatus = ["NEW", "CONTACTED", "WON", "LOST"] as const;
export const GiftCardStatus = ["ACTIVE", "REDEEMED", "DISABLED"] as const;

const PromotionSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    title: { type: String, required: true },
    type: { type: String, enum: PromoType, required: true },
    value: { type: Number, required: true },
    minOrderPaise: { type: Number, default: 0 },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    active: { type: Boolean, default: true },
    description: String,
  },
  { timestamps: true },
);

const GiftCardSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    balancePaise: { type: Number, required: true },
    initialPaise: { type: Number, required: true },
    status: { type: String, enum: GiftCardStatus, default: "ACTIVE" },
    purchaserEmail: String,
    recipientEmail: String,
    message: String,
  },
  { timestamps: true },
);

const ServiceTypeSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: String,
    bullets: [{ type: String }],
    imageUrl: String,
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const CitySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    serviceEnabled: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const LeadSchema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    cityId: { type: Schema.Types.ObjectId, ref: "City", required: true },
    serviceTypeId: {
      type: Schema.Types.ObjectId,
      ref: "ServiceType",
      required: true,
    },
    status: { type: String, enum: LeadStatus, default: "NEW", index: true },
    notes: String,
    source: { type: String, default: "garden-services" },
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);

const BannerSchema = new Schema(
  {
    message: { type: String, required: true },
    href: String,
    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const TestimonialSchema = new Schema(
  {
    quote: { type: String, required: true },
    author: { type: String, required: true },
    role: String,
    company: String,
    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const ClientLogoSchema = new Schema(
  {
    name: { type: String, required: true },
    imageUrl: String,
    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const ProjectSchema = new Schema(
  {
    title: { type: String, required: true },
    description: String,
    imageUrl: { type: String, required: true },
    location: String,
    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const FaqSchema = new Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    page: { type: String, default: "garden-services", index: true },
    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const StoreLocationSchema = new Schema(
  {
    name: { type: String, required: true },
    address: { type: String, required: true },
    city: String,
    phone: String,
    hours: String,
    lat: Number,
    lng: Number,
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const PostSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    excerpt: String,
    content: { type: String, required: true },
    coverImage: String,
    tags: [{ type: String }],
    published: { type: Boolean, default: false },
    publishedAt: Date,
  },
  { timestamps: true },
);

const SubscriptionStubSchema = new Schema(
  {
    email: { type: String, required: true },
    plan: { type: String, default: "plant-parent" },
    status: { type: String, default: "WAITLIST" },
  },
  { timestamps: true },
);

export type LeadDocument = any;

const asModel = (name: string, schema: Schema) =>
  (models[name] ?? model(name, schema)) as any;

export const Promotion = asModel("Promotion", PromotionSchema);
export const GiftCard = asModel("GiftCard", GiftCardSchema);
export const ServiceType = asModel("ServiceType", ServiceTypeSchema);
export const City = asModel("City", CitySchema);
export const Lead = asModel("Lead", LeadSchema);
export const Banner = asModel("Banner", BannerSchema);
export const Testimonial = asModel("Testimonial", TestimonialSchema);
export const ClientLogo = asModel("ClientLogo", ClientLogoSchema);
export const Project = asModel("Project", ProjectSchema);
export const Faq = asModel("Faq", FaqSchema);
export const StoreLocation = asModel("StoreLocation", StoreLocationSchema);
export const Post = asModel("Post", PostSchema);
export const SubscriptionStub = asModel(
  "SubscriptionStub",
  SubscriptionStubSchema,
);
