"use client";

import { useState, useTransition } from "react";
import { lookupOrder } from "@/modules/orders/actions";
import { formatINR } from "@/lib/utils";

export function TrackOrderForm() {
  const [pending, start] = useTransition();
  const [order, setOrder] = useState<{
    number: string;
    status: string;
    totalPaise: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          start(async () => {
            setError(null);
            setOrder(null);
            const res = await lookupOrder(
              String(fd.get("number")),
              String(fd.get("phone")),
            );
            if (!res) setError("Order not found");
            else setOrder(res);
          });
        }}
      >
        <input
          name="number"
          required
          placeholder="Order number (e.g. FS-...)"
          className="w-full border border-sand bg-cream px-3 py-2"
        />
        <input
          name="phone"
          required
          placeholder="Phone used at checkout"
          className="w-full border border-sand bg-cream px-3 py-2"
        />
        <button
          type="submit"
          disabled={pending}
          className="w-full bg-forest py-3 text-sm font-semibold text-mist"
        >
          {pending ? "Looking up…" : "Track"}
        </button>
      </form>
      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}
      {order && (
        <div className="mt-6 border border-sand bg-white/70 p-4">
          <p className="font-semibold">{order.number}</p>
          <p className="text-sm text-muted">Status: {order.status}</p>
          <p className="mt-2 font-medium">{formatINR(order.totalPaise)}</p>
        </div>
      )}
    </div>
  );
}
