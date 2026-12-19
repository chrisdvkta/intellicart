import Link from "next/link";
import AdminOrderList from "@/components/admin/admin-order-list";
import { getSessionUser, getSessionToken } from "@/lib/session";
import { orderService } from "@/services/order-service";
import type { Order } from "@/lib/types";

export default async function AdminOrdersPage() {
  const user = await getSessionUser();

  if (!user?.admin) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-700 shadow-lg">
        <h1 className="text-3xl font-semibold text-slate-900">Admin only</h1>
        <p className="mt-2">Sign in with an admin account to manage orders.</p>
        <Link href="/auth/login?redirectTo=%2Fadmin%2Forders" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-slate-900 px-4 text-white">
          Sign in
        </Link>
      </div>
    );
  }

  const token = await getSessionToken();
  let ordersUnavailable = false;
  let orders: Order[] = [];
  try {
    if (!token) throw new Error("Admin session is missing");
    orders = await orderService(token).getAllOrders();
  } catch (error) {
    console.error("Could not load admin orders", error);
    ordersUnavailable = true;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-emerald-700">Admin · Orders</p>
        <h1 className="text-3xl font-semibold text-slate-900">Advance statuses</h1>
        <p className="text-slate-600">Pick an order below and update its status instantly.</p>
      </div>

      {ordersUnavailable ? (
        <div role="alert" className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-amber-950 shadow-lg">
          Orders could not be loaded. Please refresh and try again.
        </div>
      ) : (
        <AdminOrderList orders={orders} />
      )}

      <div className="rounded-3xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-lg">
        <p className="font-semibold text-slate-900">Status flow</p>
        <p>pending → confirmed → processing → shipped → delivered (or cancelled)</p>
      </div>
    </div>
  );
}
