import { connectMongo } from "@/lib/mongodb";
import { Promotion } from "@/models";
import { formatINR } from "@/lib/utils";

export default async function AdminPromotionsPage() {
  await connectMongo();
  const promos = await Promotion.find().sort({ createdAt: -1 }).lean();

  return (
    <div>
      <h1 className="fs-display text-4xl text-forest">Promotions</h1>
      <ul className="mt-8 space-y-3">
        {promos.map((p) => (
          <li key={String(p._id)} className="border border-sand bg-cream p-4">
            <p className="font-semibold">
              {p.code} — {p.title}
            </p>
            <p className="text-sm text-muted">
              {p.type} · value {p.value}
              {p.type === "FIXED" ? ` (${formatINR(p.value)})` : p.type === "PERCENT" ? "%" : ""}
              · min {formatINR(p.minOrderPaise)} ·{" "}
              {p.active ? "Active" : "Inactive"}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
