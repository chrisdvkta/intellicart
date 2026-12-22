import type { Metadata } from "next";
import Link from "next/link";
import OrderList from "@/components/admin/order-list";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { PageIntro } from "@/components/ui/page-intro";
import type { Order, OrderStatus } from "@/lib/types";
import { orderService } from "@/services/order-service";
import { NEEDS_ACTION, getAdminToken, loadAll, newestFirst } from "../_lib/admin-data";

export const metadata: Metadata = { title: "Orders" };

const TABS: { key: string; label: string; empty: string; statuses?: OrderStatus[] }[] = [
  { key: "all", label: "All", empty: "" },
  { key: "needs-action", label: "Needs action", empty: "Nothing is waiting on you.", statuses: NEEDS_ACTION },
  { key: "shipped", label: "Shipped", empty: "No orders are on their way right now.", statuses: ["shipped"] },
  { key: "delivered", label: "Delivered", empty: "No orders have been delivered yet.", statuses: ["delivered"] },
  { key: "cancelled", label: "Cancelled", empty: "No orders have been cancelled.", statuses: ["cancelled"] },
];

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const token = await getAdminToken();
  if (!token) return null;

  const { status } = await searchParams;
  const tab = TABS.find((t) => t.key === status) ?? TABS[0];
  const { data, error } = await loadAll<[Order[]]>([orderService(token).getAllOrders()], "Couldn't load orders.");
  const orders = (data?.[0] ?? []).toSorted(newestFirst);
  const inTab = (t: (typeof TABS)[number]) => (t.statuses ? orders.filter((o) => t.statuses!.includes(o.status)) : orders);
  const shown = inTab(tab);
  const waiting = inTab(TABS[1]).length;

  return (
    <div className="space-y-8">
      <PageIntro title="Orders">
        {waiting === 0
          ? "Every order is shipped, delivered, or cancelled."
          : `${waiting} ${waiting === 1 ? "order needs" : "orders need"} confirming, packing, or shipping.`}
      </PageIntro>

      {error ? (
        <Notice tone="error" title="Orders didn't load">
          {error} Refresh the page to try again.
        </Notice>
      ) : (
        <>
          <nav aria-label="Filter orders" className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <ul className="flex w-max gap-2">
              {TABS.map((t) => {
                const active = t.key === tab.key;
                return (
                  <li key={t.key}>
                    <Link
                      href={t.key === "all" ? "/admin/orders" : `/admin/orders?status=${t.key}`}
                      aria-current={active ? "page" : undefined}
                      className={`flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
                        active ? "border-graphite bg-graphite text-white" : "border-mist bg-paper text-graphite hover:border-graphite"
                      }`}
                    >
                      {t.label}
                      <span className={`type-compact tabular ${active ? "text-white/70" : "text-slate"}`}>{inTab(t).length}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {shown.length > 0 ? (
            <OrderList orders={shown} />
          ) : (
            <EmptyState
              title={
                orders.length === 0
                  ? "No orders yet"
                  : tab.statuses === NEEDS_ACTION
                    ? "All caught up"
                    : `No ${tab.label.toLowerCase()} orders`
              }
              action={
                orders.length > 0 ? (
                  <LinkButton href="/admin/orders" variant="secondary">
                    Show all orders
                  </LinkButton>
                ) : undefined
              }
            >
              {orders.length === 0
                ? "Orders appear here as soon as a shopper checks out."
                : tab.empty}
            </EmptyState>
          )}
        </>
      )}
    </div>
  );
}
