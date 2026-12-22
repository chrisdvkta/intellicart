import type { OrderStatus } from "@/lib/types";

const pill = "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap";

export function VisibilityBadge({ active }: { active: boolean }) {
  return active ? (
    <span className={`${pill} border-success/25 bg-success/8 text-success`}>Live</span>
  ) : (
    <span className={`${pill} border-mist bg-haze text-slate`}>Hidden</span>
  );
}

/** Stock count, in warning at five or fewer and danger when sold out. */
export function StockCount({ value, low = 5 }: { value: number; low?: number }) {
  const tone = value === 0 ? "text-danger" : value <= low ? "text-warning" : "text-graphite";
  return (
    <span className={`type-compact tabular font-semibold ${tone}`}>
      {value === 0 ? "Sold out" : `${value} in stock`}
    </span>
  );
}

const statusTone: Record<OrderStatus, string> = {
  pending: "bg-warning",
  confirmed: "bg-ultramarine",
  processing: "bg-ultramarine",
  shipped: "bg-lilac",
  delivered: "bg-success",
  cancelled: "bg-slate/50",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`${pill} border-mist bg-paper text-graphite`}>
      <span aria-hidden className={`size-1.5 rounded-full ${statusTone[status]}`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
