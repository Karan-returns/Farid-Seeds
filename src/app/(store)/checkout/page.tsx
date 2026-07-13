import { CheckoutForm } from "@/components/store/CheckoutForm";
import { getCart } from "@/modules/cart/actions";
import { calculatePricing } from "@/modules/promotions/pricing";
import { getEnv } from "@/lib/env";
import { formatINR } from "@/lib/utils";
import { auth } from "@/lib/auth";
import Link from "next/link";

export default async function CheckoutPage() {
  const [cart, session] = await Promise.all([getCart(), auth()]);
  if (!cart.items.length) {
    return (
      <div className="fs-container py-12">
        <h1 className="fs-display text-4xl text-forest">Checkout</h1>
        <p className="mt-4 text-muted">Your cart is empty.</p>
        <Link href="/plants" className="mt-4 inline-block font-semibold text-leaf">
          Shop plants
        </Link>
      </div>
    );
  }

  const env = getEnv();
  const pricing = await calculatePricing({
    subtotalPaise: cart.subtotalPaise,
    promoCode: cart.promoCode,
    freeShipAbovePaise: env.FREE_SHIP_ABOVE_PAISE,
  });

  return (
    <div className="fs-container py-12">
      <h1 className="fs-display text-4xl text-forest">Checkout</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <CheckoutForm
          userId={session?.user?.id}
          defaultName={session?.user?.name ?? ""}
          defaultEmail={session?.user?.email ?? ""}
          defaultPhone={session?.user?.phone ?? ""}
          promoCode={cart.promoCode}
        />
        <aside className="h-fit border border-sand bg-white/60 p-6">
          <h2 className="font-semibold text-forest">Order summary</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {cart.items.map(
              (i) =>
                i && (
                  <li key={i.id} className="flex justify-between gap-4">
                    <span>
                      {i.title} × {i.quantity}
                    </span>
                    <span>{formatINR(i.lineTotalPaise)}</span>
                  </li>
                ),
            )}
          </ul>
          <div className="mt-4 flex justify-between border-t border-sand pt-3 font-semibold">
            <span>Total</span>
            <span>{formatINR(pricing.totalPaise)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
