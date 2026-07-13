"use server";

import { trackOrder } from "@/modules/checkout";

export async function lookupOrder(number: string, phone: string) {
  const order = await trackOrder(number.trim(), phone.trim());
  if (!order) return null;
  return {
    number: order.number,
    status: order.status,
    totalPaise: order.totalPaise,
  };
}
