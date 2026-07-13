import { notFound } from "next/navigation";
import { connectMongo } from "@/lib/mongodb";
import { Order } from "@/models";
import { formatINR } from "@/lib/utils";
import Link from "next/link";

type Props = {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ paid?: string }>;
};

export default async function OrderDetailPage({ params, searchParams }: Props) {
  const { number } = await params;
  const { paid } = await searchParams;
  await connectMongo();
  const order = await Order.findOne({ number }).lean();
  if (!order) notFound();

  return (
    <div className="fs-container py-12">
      {paid && (
        <p className="mb-4 border border-sage bg-mist px-4 py-3 text-sm text-forest">
          Payment received. Thank you!
        </p>
      )}
      <p className="text-sm text-muted">
        <Link href="/account" className="hover:text-leaf">
          Account
        </Link>{" "}
        / Order
      </p>
      <h1 className="fs-display mt-2 text-4xl text-forest">{order.number}</h1>
      <p className="mt-2 text-muted">Status: {order.status}</p>
      <ul className="mt-8 space-y-3">
        {order.items.map((item, i) => (
          <li key={i} className="flex justify-between border-b border-sand py-3 text-sm">
            <span>
              {item.title} × {item.quantity}
            </span>
            <span>
              {formatINR((item.unitPricePaise ?? 0) * (item.quantity ?? 0))}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-right text-lg font-semibold">
        Total {formatINR(order.totalPaise)}
      </p>
    </div>
  );
}
