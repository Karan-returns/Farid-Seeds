"use server";

import { customAlphabet } from "nanoid";
import { connectMongo } from "@/lib/mongodb";
import { GiftCard } from "@/models";

const codeGen = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 10);

export async function purchaseGiftCard(input: {
  amountPaise: number;
  purchaserEmail: string;
  recipientEmail: string;
  message?: string;
}) {
  if (input.amountPaise < 50000) {
    return { ok: false as const, error: "Minimum gift card is ₹500" };
  }
  await connectMongo();
  const code = `GC${codeGen()}`;
  await GiftCard.create({
    code,
    balancePaise: input.amountPaise,
    initialPaise: input.amountPaise,
    status: "ACTIVE",
    purchaserEmail: input.purchaserEmail,
    recipientEmail: input.recipientEmail,
    message: input.message,
  });
  // In production: charge via Razorpay then email code
  return { ok: true as const, code };
}
