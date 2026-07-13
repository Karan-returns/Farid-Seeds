import Link from "next/link";
import { connectMongo } from "@/lib/mongodb";
import { Banner } from "@/models";

export async function PromoTicker() {
  await connectMongo();
  const banners = await Banner.find({ active: true })
    .sort({ sortOrder: 1 })
    .lean();
  const messages =
    banners.length > 0
      ? banners
      : [{ message: "Free Delivery Above ₹499", href: "/plants" }];

  return (
    <div className="overflow-hidden bg-forest text-mist text-sm">
      <div className="flex animate-[marquee_28s_linear_infinite] gap-12 whitespace-nowrap py-2">
        {[...messages, ...messages].map((b, i) => (
          <Link
            key={i}
            href={b.href || "/"}
            className="inline-flex shrink-0 opacity-95 hover:opacity-100"
          >
            {b.message}
          </Link>
        ))}
      </div>
      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
