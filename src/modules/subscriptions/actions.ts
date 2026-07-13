"use server";

import { connectMongo } from "@/lib/mongodb";
import { SubscriptionStub } from "@/models";

export async function joinSubscriptionWaitlist(email: string) {
  await connectMongo();
  await SubscriptionStub.findOneAndUpdate(
    { email: email.toLowerCase() },
    { email: email.toLowerCase(), plan: "plant-parent", status: "WAITLIST" },
    { upsert: true },
  );
  return { ok: true as const };
}
