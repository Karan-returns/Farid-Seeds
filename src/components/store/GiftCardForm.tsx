"use client";

import { useState, useTransition } from "react";
import { purchaseGiftCard } from "@/modules/gift-cards/actions";

export function GiftCardForm() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          setError(null);
          const res = await purchaseGiftCard({
            amountPaise: Number(fd.get("amount")) * 100,
            purchaserEmail: String(fd.get("purchaserEmail")),
            recipientEmail: String(fd.get("recipientEmail")),
            message: String(fd.get("message") || ""),
          });
          if (res.ok) setResult(`Gift card created: ${res.code}`);
          else setError(res.error);
        });
      }}
    >
      <label className="block text-sm">
        Amount (₹)
        <select
          name="amount"
          className="mt-1 w-full border border-sand bg-cream px-3 py-2"
          defaultValue="500"
        >
          {[500, 1000, 2000, 5000].map((a) => (
            <option key={a} value={a}>
              ₹{a}
            </option>
          ))}
        </select>
      </label>
      <input
        name="purchaserEmail"
        type="email"
        required
        placeholder="Your email"
        className="w-full border border-sand bg-cream px-3 py-2"
      />
      <input
        name="recipientEmail"
        type="email"
        required
        placeholder="Recipient email"
        className="w-full border border-sand bg-cream px-3 py-2"
      />
      <textarea
        name="message"
        placeholder="Message (optional)"
        className="w-full border border-sand bg-cream px-3 py-2"
        rows={3}
      />
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-forest py-3 text-sm font-semibold text-mist"
      >
        {pending ? "Creating…" : "Purchase gift card"}
      </button>
      {result && <p className="text-sm text-leaf">{result}</p>}
      {error && <p className="text-sm text-red-700">{error}</p>}
    </form>
  );
}
