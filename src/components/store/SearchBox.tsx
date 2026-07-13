"use client";

import { useDeferredValue, useEffect, useState } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/utils";

type Hit = {
  slug: string;
  title: string;
  image: string | null;
  pricePaise: number;
};

export function SearchBox() {
  const [q, setQ] = useState("");
  const deferred = useDeferredValue(q);
  const [hits, setHits] = useState<Hit[]>([]);

  useEffect(() => {
    if (!deferred.trim()) {
      setHits([]);
      return;
    }
    const ctrl = new AbortController();
    fetch(`/api/search?q=${encodeURIComponent(deferred)}`, {
      signal: ctrl.signal,
    })
      .then((r) => r.json())
      .then((d) => setHits(d.items ?? []))
      .catch(() => {});
    return () => ctrl.abort();
  }, [deferred]);

  return (
    <div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search plants, seeds, pots…"
        className="w-full border border-sand bg-cream px-4 py-3 outline-none focus:border-leaf"
        autoFocus
      />
      <ul className="mt-4 divide-y divide-sand">
        {hits.map((h) => (
          <li key={h.slug}>
            <Link
              href={`/products/${h.slug}`}
              className="flex items-center justify-between py-3 hover:text-leaf"
            >
              <span>{h.title}</span>
              <span className="text-sm text-muted">
                {formatINR(h.pricePaise)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
