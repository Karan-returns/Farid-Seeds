"use server";

import { connectMongo } from "@/lib/mongodb";
import { Order } from "@/models";
import { revalidatePath } from "next/cache";

export async function updateOrderStatus(orderId: string, status: string) {
  await connectMongo();
  await Order.findByIdAndUpdate(orderId, { status });
  revalidatePath("/admin/orders");
}
