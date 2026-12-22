import CancelOrderButton from "@/components/orders/cancel-order-button";
import OrderProgress from "@/components/orders/order-progress";
import ProductImage from "@/components/ui/product-image";
import { formatDate, formatPrice, paymentMethodLabel, titleCase } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

const CANCELLABLE: OrderStatus[] = ["pending", "confirmed"];

const statusTone: Record<OrderStatus, string> = {
  pending: "bg-haze text-graphite",
  confirmed: "bg-ultramarine/10 text-ultramarine",
  processing: "bg-ultramarine/10 text-ultramarine",
  shipped: "bg-ultramarine/10 text-ultramarine",
  delivered: "bg-success/10 text-success",
  cancelled: "bg-danger/10 text-danger",
};

export default function OrderCard({ order, highlighted = false }: { order: Order; highlighted?: boolean }) {
  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const headingId = `order-${order.id}-heading`;

  return (
    <article
      id={`order-${order.id}`}
      aria-labelledby={headingId}
      className={`overflow-hidden rounded-panel border bg-paper ${highlighted ? "border-ultramarine ring-4 ring-ultramarine/12" : "border-mist"}`}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-5 pt-6 sm:px-8 sm:pt-7">
        <div>
          <h2 id={headingId} className="type-compact text-2xl font-bold tracking-tight">
            Order <span className="tabular">#{order.id}</span>
          </h2>
          {order.created_at && (
            <p className="mt-1 text-sm text-slate">
              Placed <time dateTime={order.created_at}>{formatDate(order.created_at)}</time>
            </p>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusTone[order.status]}`}>
            {titleCase(order.status)}
          </span>
          <p className="type-heading tabular text-2xl">
            <span className="sr-only">Total </span>
            {formatPrice(order.total_amount)}
          </p>
        </div>
      </header>

      <div className="px-5 pt-6 sm:px-8">
        <OrderProgress status={order.status} />
      </div>

      <div className="mt-6 grid gap-6 border-t border-mist px-5 py-6 sm:px-8 md:grid-cols-[minmax(0,1fr)_16rem] md:gap-10">
        <section aria-label={`Items in order ${order.id}`}>
          <p className="text-sm font-semibold">
            <span className="tabular">{units}</span> {units === 1 ? "item" : "items"}
          </p>
          <ul className="mt-3 space-y-3">
            {order.items.map((item) => {
              const name = item.product_name ?? `Product ${item.product_id}`;
              return (
                <li key={item.id} className="flex items-center gap-4">
                  <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-haze">
                    <ProductImage src={item.image_url} alt="" width={160} className="mix-blend-multiply" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{name}</p>
                    <p className="tabular text-sm text-slate">
                      {item.quantity} × {formatPrice(item.price_at_time)}
                    </p>
                  </div>
                  <p className="tabular shrink-0 text-sm font-semibold">
                    {formatPrice(item.quantity * item.price_at_time)}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <dl className="grid grid-cols-2 gap-4 text-sm md:block md:space-y-4 md:border-l md:border-mist md:pl-8">
          <div>
            <dt className="font-semibold">Ship to</dt>
            <dd className="mt-1 whitespace-pre-line break-words text-slate">{order.shipping_address}</dd>
          </div>
          <div>
            <dt className="font-semibold">Payment</dt>
            <dd className="mt-1 text-slate">{paymentMethodLabel(order.payment_method)}</dd>
          </div>
        </dl>
      </div>

      {CANCELLABLE.includes(order.status) && (
        <footer className="border-t border-mist bg-chalk/60 px-5 py-4 sm:px-8">
          <CancelOrderButton orderId={order.id} />
        </footer>
      )}
    </article>
  );
}
