import Link from "next/link";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "Plants", href: "/plants" },
      { label: "Seeds", href: "/seeds" },
      { label: "Pots & Planters", href: "/pots" },
      { label: "Plant Care", href: "/plant-care" },
      { label: "Offers", href: "/offers" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Garden Services", href: "/garden-services" },
      { label: "Locate Store", href: "/locate-store" },
      { label: "Track Order", href: "/track-order" },
      { label: "Gift Cards", href: "/gift-cards" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Shipping Policy", href: "/policies/shipping" },
      { label: "Privacy Policy", href: "/policies/privacy" },
      { label: "Terms", href: "/policies/terms" },
      { label: "30-Day Guarantee", href: "/policies/guarantee" },
      { label: "Contact", href: "/garden-services#contact" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-sand bg-forest text-mist">
      <div className="fs-container grid gap-10 py-14 md:grid-cols-4">
        <div>
          <p className="fs-display text-3xl text-highlight">FaridSeeds</p>
          <p className="mt-3 max-w-xs text-sm text-sage">
            Plants, seeds, and professional garden care — grown with care for
            homes and workplaces across India.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="text-sm font-semibold uppercase tracking-wide text-highlight">
              {col.title}
            </p>
            <ul className="mt-4 space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-sage transition hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-sage">
        © {new Date().getFullYear()} FaridSeeds. All rights reserved.
      </div>
    </footer>
  );
}
