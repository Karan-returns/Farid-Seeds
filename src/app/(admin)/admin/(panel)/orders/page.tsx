import { connectMongo } from "@/lib/mongodb";
import { Order } from "@/models";
import { formatINR } from "@/lib/utils";
import { updateOrderStatus } from "@/modules/admin/actions";

export default async function AdminOrdersPage() {
  await connectMongo();
  const orders = await Order.find().sort({ createdAt: -1 }).limit(50).lean();

  return (
    <div>
      <h1 className="fs-display text-4xl text-forest">Customer orders</h1>
      <p className="mt-2 text-muted">
        Update status as you pack and ship. Customers can track with their order
        number.
      </p>
      <ul className="mt-8 space-y-4">
        {orders.map((o) => (
          <li key={String(o._id)} className="border border-sand bg-cream p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{o.number}</p>
                <p className="text-sm text-muted">
                  {o.phone} · {formatINR(o.totalPaise)} · {o.status}
                </p>
              </div>
              <form
                action={async (fd) => {
                  "use server";
                  await updateOrderStatus(
                    String(o._id),
                    String(fd.get("status")),
                  );
                }}
                className="flex gap-2"
              >
                <select
                  name="status"
                  defaultValue={o.status}
                  className="border border-sand bg-white px-2 py-1 text-sm"
                >
                  {[
                    "PENDING",
                    "PAID",
                    "FULFILLING",
                    "SHIPPED",
                    "DELIVERED",
                    "CANCELLED",
                    "FAILED",
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button type="submit" className="bg-forest px-3 py-1 text-sm text-mist">
                  Update
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
