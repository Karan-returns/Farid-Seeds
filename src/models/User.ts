import { Schema, models, model } from "mongoose";

export const UserRole = ["CUSTOMER", "ADMIN"] as const;

const AddressSchema = new Schema(
  {
    label: { type: String, default: "Home" },
    line1: { type: String, required: true },
    line2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true },
);

const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, lowercase: true, sparse: true, unique: true },
    phone: { type: String, sparse: true, unique: true },
    passwordHash: String,
    role: { type: String, enum: UserRole, default: "CUSTOMER" },
    emailVerified: { type: Boolean, default: false },
    phoneVerified: { type: Boolean, default: false },
    addresses: [AddressSchema],
  },
  { timestamps: true },
);

export type UserDocument = any;
export const User = (models.User ?? model("User", UserSchema)) as any;
