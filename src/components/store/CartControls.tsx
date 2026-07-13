"use client";

import { useTransition } from "react";
import { updateCartQty, removeCartItem } from "@/modules/cart/actions";

export function CartControls({
  itemId,
  quantity,
}: {
  itemId: string;
  quantity: number;
}) {
  const [pending, start] = useTransition();

  return (
    <div className="mt-3 flex items-center gap-3">
      <button
        type="button"
        disabled={pending}
        className="h-8 w-8 border border-sand"
        onClick={() =>
          start(() => {
            void updateCartQty(itemId, quantity - 1);
          })
        }
      >
        −
      </button>
      <span className="min-w-6 text-center text-sm">{quantity}</span>
      <button
        type="button"
        disabled={pending}
        className="h-8 w-8 border border-sand"
        onClick={() =>
          start(() => {
            void updateCartQty(itemId, quantity + 1);
          })
        }
      >
        +
      </button>
      <button
        type="button"
        disabled={pending}
        className="text-sm text-muted underline"
        onClick={() =>
          start(() => {
            void removeCartItem(itemId);
          })
        }
      >
        Remove
      </button>
    </div>
  );
}
