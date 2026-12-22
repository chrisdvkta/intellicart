import type { Metadata } from "next";
import Link from "next/link";
import { StockCount, OrderStatusBadge } from "@/components/admin/badges";
import { Notice } from "@/components/ui/notice";
import { PageIntro } from "@/components/ui/page-intro";
import ProductImage from "@/components/ui/product-image";
import { formatDate, formatPrice } from "@/lib/format";
import type { Order, Product } from "@/lib/types";
import { catalogService } from "@/services/catalog-service";
import { orderService } from "@/services/order-service";
import { LOW_STOCK, NEEDS_ACTION, getAdminToken, loadAll, newestFirst } from "./_lib/admin-data";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminOverviewPage() {
  const token = await getAdminToken();
  if (!token) return null;

  const { data, error } = await loadAll<[Product[], Order[]]>(
    [catalogService(token).listProducts({ includeInactive: true }), orderService(token).getAllOrders()],
    "Couldn't load the shop's numbers."
  );

  if (!data) {
    return (
      <div className="space-y-8">
        <PageIntro title="Overview" />
        <Notice tone="error" title="The overview didn't load">
          {error} Refresh the page to try again.
        </Notice>
      </div>
    );
  }

  const [products, orders] = data;
  const live = products.filter((p) => p.is_active).length;
  const lowStock = products
    .filter((p) => p.stock_quantity <= LOW_STOCK)
    .toSorted((a, b) => a.stock_quantity - b.stock_quantity);
  const waiting = orders.filter((o) => NEEDS_ACTION.includes(o.status)).length;
  const counted = orders.filter((o) => o.status !== "cancelled");
  const revenue = counted.reduce((sum, o) => sum + o.total_amount, 0);
  const recent = orders.toSorted(newestFirst).slice(0, 5);

  const stats = [
    { label: "Products live", value: String(live), detail: `${products.length - live} hidden`, href: "/admin/products" },
    { label: "Low stock", value: String(lowStock.length), detail: `${LOW_STOCK} or fewer left`, href: "#low-stock", warn: lowStock.length > 0 },
    { label: "Orders to handle", value: String(waiting), detail: "Not yet shipped", href: "/admin/orders?status=needs-action", warn: waiting > 0 },
    { label: "Revenue", value: formatPrice(revenue), detail: `${counted.length} orders, excluding cancelled`, href: "/admin/orders" },
  ];

  return (
    <div className="space-y-10">
      <PageIntro title="Overview">What needs your attention in the shop today.</PageIntro>

      <div className="grid grid-cols-2 overflow-hidden rounded-card border border-mist bg-paper lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Link
            key={stat.label}
            href={stat.href}
            className={`group flex flex-col gap-1 border-mist p-5 transition-colors hover:bg-chalk sm:p-6 ${
              index % 2 === 1 ? "border-l" : ""
            } ${index >= 2 ? "border-t lg:border-t-0" : ""} ${index === 2 ? "lg:border-l" : ""}`}
          >
            <p className="flex items-center gap-2 text-sm font-medium text-slate">
              {stat.warn && <span aria-hidden className="size-1.5 rounded-full bg-warning" />}
              {stat.label}
            </p>
            <p className="type-heading tabular text-[clamp(1.6rem,3.5vw,2.4rem)] group-hover:text-ultramarine">{stat.value}</p>
            <p className="text-sm text-slate">{stat.detail}</p>
          </Link>
        ))}
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <section id="low-stock" aria-labelledby="low-stock-title" className="scroll-mt-24">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 id="low-stock-title" className="type-heading text-xl">Low stock</h2>
            <Link href="/admin/products" className="text-sm font-semibold text-ultramarine hover:text-ultramarine-deep">
              All products
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="rounded-card border border-mist bg-paper px-5 py-8 text-center text-slate">
              Everything has more than {LOW_STOCK} in stock.
            </p>
          ) : (
            <ul className="divide-y divide-mist overflow-hidden rounded-card border border-mist bg-paper">
              {lowStock.map((product) => (
                <li key={product.id}>
                  <Link href={`/admin/products?edit=${product.id}`} className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-chalk">
                    <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-haze">
                      <ProductImage src={product.image_url} alt="" width={100} />
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium">{product.name}</span>
                    <span className="text-sm">
                      <StockCount value={product.stock_quantity} low={LOW_STOCK} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="recent-title">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 id="recent-title" className="type-heading text-xl">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm font-semibold text-ultramarine hover:text-ultramarine-deep">
              All orders
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="rounded-card border border-mist bg-paper px-5 py-8 text-center text-slate">
              No orders yet. They appear here as soon as a shopper checks out.
            </p>
          ) : (
            <ul className="divide-y divide-mist overflow-hidden rounded-card border border-mist bg-paper">
              {recent.map((order) => {
                const units = order.items.reduce((n, item) => n + item.quantity, 0);
                return (
                  <li key={order.id} className="flex items-center gap-4 px-5 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="type-compact tabular font-semibold">#{order.id}</p>
                      <p className="text-sm text-slate">
                        {formatDate(order.created_at)}, {units === 1 ? "1 item" : `${units} items`}
                      </p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                    <p className="tabular w-20 text-right font-semibold">{formatPrice(order.total_amount)}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
