import Link from "next/link";
import OrderCard from "@/components/orders/order-card";
import { orderService } from "@/services/order-service";
import { getSessionToken } from "@/lib/session";

const fetchOrders = async () => {
  const token = await getSessionToken();
  if (!token) return null;
  try {
    const orders = await orderService(token).getOrders();
    return { orders };
  } catch (error) {
    console.error("Could not load orders", error);
    return { unavailable: true as const };
  }
};

export default async function OrdersPage() {
  const data = await fetchOrders();

  if (!data) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-700 shadow-lg">
        <h2 className="text-2xl font-semibold text-slate-900">Track your orders</h2>
        <p className="mt-2">Sign in to see past and current deliveries.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link href="/auth/login?redirectTo=%2Forders" className="inline-flex min-h-11 items-center rounded-full bg-slate-900 px-4 text-white">
            Sign in
          </Link>
          <Link href="/auth/register?redirectTo=%2Forders" className="inline-flex min-h-11 items-center rounded-full border border-slate-200 px-4 text-slate-900">
            Create account
          </Link>
          <Link href="/#catalog" className="inline-flex min-h-11 items-center rounded-full border border-slate-200 px-4 text-slate-900">
            Go shopping
          </Link>
        </div>
      </div>
    );
  }

  if ("unavailable" in data) {
    return (
      <div role="alert" className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center text-amber-950 shadow-lg">
        <h1 className="text-2xl font-semibold">We couldn’t load your orders</h1>
        <p className="mt-2 text-sm">Please try again in a moment. Your order history is unchanged.</p>
        <Link href="/orders" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-slate-900 px-4 text-white">
          Try again
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-emerald-700">Orders</p>
        <h1 className="text-3xl font-semibold text-slate-900">Status at a glance</h1>
        <p className="text-slate-600">Follow your order journey from pending to delivered.</p>
      </div>

      {data.orders.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-700 shadow-lg">
          <h2 className="text-xl font-semibold text-slate-900">No orders yet</h2>
          <p className="mt-2">Your orders will appear here once you check out.</p>
          <Link href="/#catalog" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-slate-900 px-4 text-white">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
