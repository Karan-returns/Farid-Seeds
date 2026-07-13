import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

const nav = [
  { href: "/admin", label: "Home" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/blogs", label: "Blog" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/leads", label: "Enquiries" },
  { href: "/admin/promotions", label: "Offers" },
];

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login?callbackUrl=/admin");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/account?error=not-admin");
  }

  return (
    <div className="min-h-screen bg-[#eef5ee]">
      <header className="border-b border-sand bg-cream">
        <div className="fs-container flex flex-wrap items-center justify-between gap-4 py-4">
          <div>
            <Link
              href="/admin"
              className="fs-display text-2xl text-forest md:text-3xl"
            >
              FaridSeeds Control Panel
            </Link>
            <p className="mt-1 text-xs text-muted">
              Signed in as {session.user.name || session.user.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/"
              target="_blank"
              className="border border-sand px-3 py-2 text-sm font-semibold text-forest"
            >
              View website
            </Link>
            <Link
              href="/account"
              className="bg-sand px-3 py-2 text-sm font-semibold text-forest"
            >
              My account
            </Link>
          </div>
        </div>
        <nav className="fs-container flex gap-1 overflow-x-auto pb-3">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap bg-white/70 px-4 py-2 text-sm font-medium text-forest hover:bg-mist"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <div className="fs-container py-8 md:py-10">{children}</div>
    </div>
  );
}
