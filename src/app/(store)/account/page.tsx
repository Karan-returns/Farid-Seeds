import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { Order } from "@/models";
import { formatINR } from "@/lib/utils";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function AccountPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/account/login");
  const { error } = await searchParams;

  await connectMongo();
  const orders = await Order.find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  return (
    <div className="fs-container py-12">
      {error === "not-admin" && (
        <p className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          This account does not have admin access. Sign in with the admin email.
        </p>
      )}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="fs-display text-4xl text-forest">Hello, {session.user.name}</h1>
          <p className="mt-2 text-muted">{session.user.email ?? session.user.phone}</p>
        </div>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button type="submit" className="text-sm font-semibold text-leaf">
            Sign out
          </button>
        </form>
      </div>

      {session.user.role === "ADMIN" ? (
        <Link
          href="/admin"
          className="mt-6 inline-block bg-forest px-5 py-3 text-sm font-semibold text-mist"
        >
          Open control panel
        </Link>
      ) : (
        <Link
          href="/admin/login"
          className="mt-6 inline-block text-sm font-semibold text-leaf underline"
        >
          Admin login
        </Link>
      )}

      <h2 className="mt-12 text-xl font-semibold text-forest">Orders</h2>
      <ul className="mt-4 divide-y divide-sand">
        {orders.map((o) => (
          <li key={String(o._id)} className="flex items-center justify-between py-4">
            <div>
              <Link
                href={`/account/orders/${o.number}`}
                className="font-medium hover:text-leaf"
              >
                {o.number}
              </Link>
              <p className="text-sm text-muted">{o.status}</p>
            </div>
            <p className="font-semibold">{formatINR(o.totalPaise)}</p>
          </li>
        ))}
        {orders.length === 0 && (
          <li className="py-6 text-muted">No orders yet.</li>
        )}
      </ul>
    </div>
  );
}
