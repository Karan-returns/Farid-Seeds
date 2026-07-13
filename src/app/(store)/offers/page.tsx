import type { Metadata } from "next";
import Link from "next/link";
import { connectMongo } from "@/lib/mongodb";
import { Promotion } from "@/models";
import { formatINR } from "@/lib/utils";

export const metadata: Metadata = { title: "Offers" };

export default async function OffersPage() {
  await connectMongo();
  const now = new Date();
  const promos = await Promotion.find({
    active: true,
    startsAt: { $lte: now },
    endsAt: { $gte: now },
  }).lean();

  return (
    <div className="fs-container py-12">
      <h1 className="fs-display text-4xl text-forest md:text-5xl">Offers</h1>
      <p className="mt-3 text-muted">
        Free delivery above ₹499. Apply codes at checkout.
      </p>
      <ul className="mt-10 space-y-4">
        {promos.map((p) => (
          <li key={String(p._id)} className="border border-sand bg-white/60 p-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-moss">
              {p.code}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-forest">{p.title}</h2>
            <p className="mt-2 text-sm text-muted">
              {p.description} · Min order {formatINR(p.minOrderPaise)}
            </p>
          </li>
        ))}
      </ul>
      <Link href="/plants" className="mt-8 inline-block font-semibold text-leaf">
        Shop now
      </Link>
    </div>
  );
}
