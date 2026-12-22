"use client";

import { updateOrderStatusAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { formatDate, formatPrice } from "@/lib/format";
import type { Order, OrderStatus, PaymentMethod } from "@/lib/types";
import { OrderStatusBadge } from "./badges";
import { useAdminCommand } from "./use-admin-action";

/** The forward step for each status; cancelling is offered separately. */
const NEXT: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: "confirmed",
  confirmed: "processing",
  processing: "shipped",
  shipped: "delivered",
};
const PAYMENT: Record<PaymentMethod, string> = {
  cash_on_delivery: "Cash on delivery",
  card: "Card",
  bank_transfer: "Bank transfer",
};

const CANCELLABLE: OrderStatus[] = ["pending", "confirmed", "processing"];

const columns = "md:grid-cols-[6rem_minmax(0,1.3fr)_minmax(0,1.6fr)_6rem_7rem_14.5rem] md:items-center md:gap-5";

export const itemsSummary = (order: Order) =>
  order.items.map((item) => `${item.quantity} × ${item.product_name ?? `Product #${item.product_id}`}`).join(", ");

export default function OrderList({ orders }: { orders: Order[] }) {
  return (
    <section aria-label="Orders" className="overflow-hidden rounded-card border border-mist bg-paper">
      <div className={`hidden border-b border-mist bg-chalk px-5 py-3 text-sm font-semibold text-slate md:grid ${columns}`}>
        <span>Order</span>
        <span>Ship to</span>
        <span>Items</span>
        <span className="text-right">Total</span>
        <span>Status</span>
        <span aria-hidden />
      </div>
      <ul className="divide-y divide-mist">
        {orders.map((order) => (
          <OrderRow key={order.id} order={order} />
        ))}
      </ul>
    </section>
  );
}

function OrderRow({ order }: { order: Order }) {
  const [pending, run] = useAdminCommand();
  const next = NEXT[order.status];

  const advance = () => next && run(() => updateOrderStatusAction(order.id, next));
  const cancel = () =>
    run(
      () => updateOrderStatusAction(order.id, "cancelled"),
      `Cancel order #${order.id}? This can't be undone.`
    );

  return (
    <li className={`grid gap-3 px-5 py-4 ${columns}`}>
      <div className="flex items-baseline justify-between gap-3 md:block">
        <p className="type-compact tabular font-semibold">#{order.id}</p>
        <p className="text-sm text-slate">{formatDate(order.created_at)}</p>
      </div>
      <div className="min-w-0 text-sm">
        <p className="md:truncate" title={order.shipping_address}>
          {order.shipping_address}
        </p>
        <p className="text-slate">{PAYMENT[order.payment_method] ?? order.payment_method}</p>
      </div>
      <p className="text-sm text-slate md:line-clamp-2" title={itemsSummary(order)}>
        {itemsSummary(order)}
      </p>
      <div className="flex items-center justify-between gap-3 md:contents">
        <p className="tabular font-semibold md:text-right">{formatPrice(order.total_amount)}</p>
        <div>
          <OrderStatusBadge status={order.status} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2 md:justify-end">
        {next && (
          <Button size="sm" onClick={advance} disabled={pending} aria-label={`Mark order #${order.id} ${next}`}>
            Mark {next}
          </Button>
        )}
        {CANCELLABLE.includes(order.status) && (
          <Button size="sm" variant="danger" onClick={cancel} disabled={pending} aria-label={`Cancel order #${order.id}`}>
            Cancel
          </Button>
        )}
        {!next && <span className="text-sm text-slate md:text-right">No further steps</span>}
      </div>
    </li>
  );
}
