import { connectMongo } from "@/lib/mongodb";
import { Order, Lead, Product } from "@/models";

export async function getAdminStats() {
  await connectMongo();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const [ordersToday, openLeads, lowStock] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: start } }),
    Lead.countDocuments({ status: "NEW" }),
    Product.countDocuments({
      status: "ACTIVE",
      "variants.quantity": { $lte: 5 },
    }),
  ]);
  return { ordersToday, openLeads, lowStock };
}
