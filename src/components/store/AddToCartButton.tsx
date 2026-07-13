"use client";

import { useState, useTransition } from "react";
import { addToCart } from "@/modules/cart/actions";

export function AddToCartButton({
  productId,
  variantId,
}: {
  productId: string;
  variantId: string;
}) {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await addToCart({ productId, variantId, quantity: 1 });
            setMessage(res.ok ? "Added to cart" : res.error);
          })
        }
        className="w-full bg-forest px-6 py-3 text-sm font-semibold text-mist transition hover:bg-leaf disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add to cart"}
      </button>
      {message && <p className="mt-2 text-sm text-leaf">{message}</p>}
    </div>
  );
}
