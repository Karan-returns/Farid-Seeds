import type { Metadata } from "next";
import { connectMongo } from "@/lib/mongodb";
import { StoreLocation } from "@/models";

export const metadata: Metadata = { title: "Locate Store" };

export default async function LocateStorePage() {
  await connectMongo();
  const stores = await StoreLocation.find({ active: true }).lean();

  return (
    <div className="fs-container py-12">
      <h1 className="fs-display text-4xl text-forest md:text-5xl">
        Locate Store
      </h1>
      <p className="mt-3 text-muted">Visit FaridSeeds in person.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {stores.map((s) => (
          <article key={String(s._id)} className="border border-sand bg-white/60 p-6">
            <h2 className="text-xl font-semibold text-forest">{s.name}</h2>
            <p className="mt-2 text-sm text-muted">{s.address}</p>
            <p className="text-sm text-muted">{s.city}</p>
            <p className="mt-3 text-sm">{s.phone}</p>
            <p className="text-sm text-muted">{s.hours}</p>
            {s.lat != null && s.lng != null && (
              <a
                className="mt-4 inline-block text-sm font-semibold text-leaf"
                href={`https://maps.google.com/?q=${s.lat},${s.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                Open in Maps
              </a>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
