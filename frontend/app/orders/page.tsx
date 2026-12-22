import type { Metadata } from "next";
import RetryButton from "@/components/ui/retry-button";
import OrderCard from "@/components/orders/order-card";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { PageIntro, PageShell } from "@/components/ui/page-intro";
import { getSessionToken } from "@/lib/session";
import type { Order } from "@/lib/types";
import { orderService } from "@/services/order-service";

export const metadata: Metadata = { title: "Orders" };

type Props = { searchParams: Promise<{ placed?: string | string[] }> };

const newestFirst = (a: Order, b: Order) =>
  (b.created_at ?? "").localeCompare(a.created_at ?? "") || b.id - a.id;

const loadOrders = async (token: string): Promise<Order[] | null> => {
  try {
    return (await orderService(token).getOrders()).toSorted(newestFirst);
  } catch (error) {
    console.error("Could not load orders", error);
    return null;
  }
};

export default async function OrdersPage({ searchParams }: Props) {
  const token = await getSessionToken();

  if (!token) {
    return (
      <PageShell className="pb-24">
        <PageIntro title="Your orders" />
        <div className="mt-10">
          <EmptyState
            title="Sign in to see your orders"
            action={
              <>
                <LinkButton href="/auth/login?redirectTo=%2Forders">Sign in</LinkButton>
                <LinkButton href="/auth/register?redirectTo=%2Forders" variant="secondary">
                  Create account
                </LinkButton>
              </>
            }
          >
            Track what you&apos;ve ordered and cancel anything that hasn&apos;t shipped yet.
          </EmptyState>
        </div>
      </PageShell>
    );
  }

  const [orders, { placed }] = await Promise.all([loadOrders(token), searchParams]);
  const placedId = Number(Array.isArray(placed) ? placed[0] : placed) || null;
  const placedOrder = orders?.find((order) => order.id === placedId && order.status !== "cancelled");
  const count = orders?.length ?? 0;

  return (
    <PageShell className="pb-24">
      <PageIntro
        title="Your orders"
        actions={count > 0 ? <LinkButton href="/products" variant="secondary">Keep shopping</LinkButton> : undefined}
      >
        {count > 0 ? (
          <>
            <span className="tabular">{count}</span> {count === 1 ? "order" : "orders"}, newest first.
          </>
        ) : null}
      </PageIntro>

      <div className="mt-10 space-y-6">
        {placedOrder && (
          <Notice tone="success" title={`Order #${placedOrder.id} placed`}>
            {placedOrder.payment_method === "cash_on_delivery"
              ? "Have the cash ready when it arrives. You can cancel it until it starts processing."
              : "Thanks for your order. You'll see its progress here."}
          </Notice>
        )}

        {orders === null ? (
          <Notice tone="error" title="Your orders didn't load" action={<RetryButton />}>
            The shop couldn&apos;t reach your order history just now.
          </Notice>
        ) : orders.length === 0 ? (
          <EmptyState title="No orders yet" action={<LinkButton href="/products">Browse the catalog</LinkButton>}>
            When you place an order, it shows up here with its delivery progress.
          </EmptyState>
        ) : (
          <ul className="space-y-6">
            {orders.map((order) => (
              <li key={order.id}>
                <OrderCard order={order} highlighted={order.id === placedId} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageShell>
  );
}
