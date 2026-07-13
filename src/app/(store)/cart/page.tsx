import Link from "next/link";
import Image from "next/image";
import { getCart, applyPromoToCart } from "@/modules/cart/actions";
import { formatINR } from "@/lib/utils";
import { calculatePricing } from "@/modules/promotions/pricing";
import { getEnv } from "@/lib/env";
import { CartControls } from "@/components/store/CartControls";

export default async function CartPage() {
  const cart = await getCart();
  const env = getEnv();
  const pricing = await calculatePricing({
    subtotalPaise: cart.subtotalPaise,
    promoCode: cart.promoCode,
    freeShipAbovePaise: env.FREE_SHIP_ABOVE_PAISE,
  });

  return (
    <div className="fs-container py-12">
      <h1 className="fs-display text-4xl text-forest">Your cart</h1>
      {cart.items.length === 0 ? (
        <div className="mt-10">
          <p className="text-muted">Your cart is empty.</p>
          <Link
            href="/plants"
            className="mt-4 inline-block font-semibold text-leaf"
          >
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
          <ul className="space-y-6">
            {cart.items.map(
              (item) =>
                item && (
                  <li
                    key={item.id}
                    className="flex gap-4 border-b border-sand pb-6"
                  >
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden bg-sand">
                      {item.imageUrl && (
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          className="object-cover"
                          sizes="96px"
                        />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col">
                      <Link
                        href={`/products/${item.slug}`}
                        className="font-medium text-ink hover:text-leaf"
                      >
                        {item.title}
                      </Link>
                      <p className="text-sm text-muted">{item.variantTitle}</p>
                      <p className="mt-1 font-semibold">
                        {formatINR(item.pricePaise)}
                      </p>
                      <CartControls itemId={item.id} quantity={item.quantity} />
                    </div>
                    <p className="font-semibold">
                      {formatINR(item.lineTotalPaise)}
                    </p>
                  </li>
                ),
            )}
          </ul>

          <aside className="h-fit border border-sand bg-white/60 p-6">
            <h2 className="text-lg font-semibold text-forest">Summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{formatINR(pricing.subtotalPaise)}</dd>
              </div>
              {pricing.discountPaise > 0 && (
                <div className="flex justify-between text-leaf">
                  <dt>Discount</dt>
                  <dd>-{formatINR(pricing.discountPaise)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>Shipping</dt>
                <dd>
                  {pricing.shippingPaise === 0
                    ? "Free"
                    : formatINR(pricing.shippingPaise)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-sand pt-3 text-base font-semibold">
                <dt>Total</dt>
                <dd>{formatINR(pricing.totalPaise)}</dd>
              </div>
            </dl>
            <form
              action={async (fd) => {
                "use server";
                const code = String(fd.get("code") ?? "");
                if (code) await applyPromoToCart(code);
              }}
              className="mt-4 flex gap-2"
            >
              <input
                name="code"
                defaultValue={cart.promoCode ?? ""}
                placeholder="Promo code"
                className="flex-1 border border-sand bg-cream px-3 py-2 text-sm outline-none focus:border-leaf"
              />
              <button type="submit" className="bg-sand px-3 text-sm font-semibold">
                Apply
              </button>
            </form>
            <Link
              href="/checkout"
              className="mt-6 block bg-forest py-3 text-center text-sm font-semibold text-mist"
            >
              Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
