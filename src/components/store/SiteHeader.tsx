import Link from "next/link";
import { Search, ShoppingBag, User } from "lucide-react";
import { auth } from "@/lib/auth";
import { getCart } from "@/modules/cart/actions";

const nav = [
  {
    label: "Plants",
    href: "/plants",
    children: [
      { label: "Indoor Plants", href: "/plants" },
      { label: "Bestsellers", href: "/collections/bestsellers" },
      { label: "Living Room", href: "/collections/living-room" },
      { label: "Bedroom", href: "/collections/bedroom" },
    ],
  },
  {
    label: "Seeds",
    href: "/seeds",
    children: [
      { label: "Vegetable Seeds", href: "/seeds" },
      { label: "Flower Seeds", href: "/collections/new-arrivals" },
    ],
  },
  { label: "Pots & Planters", href: "/pots", children: [] },
  { label: "Plant Care", href: "/plant-care", children: [] },
  { label: "Garden Services", href: "/garden-services", children: [] },
  { label: "Offers", href: "/offers", children: [] },
  { label: "Blog", href: "/blog", children: [] },
];

export async function SiteHeader() {
  const [session, cart] = await Promise.all([auth(), getCart()]);
  const count = cart.items.reduce((n, i) => n + (i?.quantity ?? 0), 0);

  return (
    <header className="sticky top-0 z-50 border-b border-sand/80 bg-cream/90 backdrop-blur-md">
      <div className="fs-container flex items-center justify-between gap-4 py-3">
        <Link href="/" className="fs-display text-2xl text-forest md:text-3xl">
          FaridSeeds
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          {nav.map((item) => (
            <div key={item.href} className="group relative">
              <Link
                href={item.href}
                className="text-sm font-medium text-ink/80 transition hover:text-leaf"
              >
                {item.label}
              </Link>
              {item.children.length > 0 && (
                <div className="invisible absolute left-0 top-full z-20 min-w-48 translate-y-2 rounded-xl border border-sand bg-cream p-3 opacity-0 shadow-lg transition group-hover:visible group-hover:translate-y-1 group-hover:opacity-100">
                  {item.children.map((c) => (
                    <Link
                      key={c.href}
                      href={c.href}
                      className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-mist hover:text-forest"
                    >
                      {c.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/search"
            className="rounded-full p-2 text-muted hover:bg-mist hover:text-forest"
            aria-label="Search"
            title="Search"
          >
            <Search className="h-5 w-5" />
          </Link>
          <Link
            href={session ? "/account" : "/account/login"}
            className="rounded-full p-2 text-muted hover:bg-mist hover:text-forest"
            aria-label="Account"
          >
            <User className="h-5 w-5" />
          </Link>
          <Link
            href="/cart"
            className="relative rounded-full p-2 text-muted hover:bg-mist hover:text-forest"
            aria-label="Cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-leaf px-1 text-[10px] font-semibold text-white">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
