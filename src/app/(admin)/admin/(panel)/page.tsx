import Link from "next/link";
import { getAdminStats } from "@/modules/admin/stats";
import { AdminPageHeader } from "@/components/admin/AdminUI";

const cards = [
  {
    href: "/admin/products/new",
    title: "Add a product",
    body: "Upload a photo, set the price, and put it on the website.",
    cta: "Add product",
  },
  {
    href: "/admin/blogs/new",
    title: "Write a blog post",
    body: "Share care tips and stories your customers can read.",
    cta: "Write post",
  },
  {
    href: "/admin/products",
    title: "Manage products",
    body: "Edit prices, stock, photos, or hide items from the shop.",
    cta: "Open products",
  },
  {
    href: "/admin/leads",
    title: "Garden enquiries",
    body: "See callback requests from the Garden Services page.",
    cta: "View enquiries",
  },
];

export default async function AdminDashboard() {
  const stats = await getAdminStats();

  return (
    <div>
      <AdminPageHeader
        title="Welcome"
        subtitle="This is your shop control panel. Use the big buttons below — no technical knowledge needed."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          ["Orders today", stats.ordersToday, "New purchases"],
          ["Open enquiries", stats.openLeads, "Need a callback"],
          ["Low stock items", stats.lowStock, "Running out"],
        ].map(([label, value, hint]) => (
          <div key={String(label)} className="border border-sand bg-cream p-5">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-forest">{value}</p>
            <p className="mt-1 text-xs text-muted">{hint}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-lg font-semibold text-forest">What do you want to do?</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="block border border-sand bg-cream p-6 transition hover:border-moss"
          >
            <h3 className="text-xl font-semibold text-forest">{c.title}</h3>
            <p className="mt-2 text-sm text-muted">{c.body}</p>
            <span className="mt-4 inline-block text-sm font-semibold text-leaf">
              {c.cta} →
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-10 border border-dashed border-sand bg-white/50 p-5 text-sm text-muted">
        <p className="font-semibold text-forest">Quick help</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            To sell something new: <strong>Products → Add product</strong>
          </li>
          <li>
            To publish an article: <strong>Blog → Write a post</strong>
          </li>
          <li>
            Photos: use your phone or computer — JPG/PNG under 5 MB works best
          </li>
          <li>
            “Live on website” means customers can see and buy it; “Hidden” keeps
            it private
          </li>
        </ul>
      </div>
    </div>
  );
}
