"use client";

import { useState } from "react";
import CartLine from "@/components/cart/cart-line";
import CheckoutForm from "@/components/cart/checkout-form";
import OrderSummary from "@/components/cart/order-summary";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageIntro } from "@/components/ui/page-intro";
import type { CartSummary } from "@/lib/types";

const unitLabel = (count: number) => `${count} ${count === 1 ? "item" : "items"}`;

/**
 * The cart lines, the summary, and checkout. Placing an order empties the cart on
 * the server, and the action's revalidation re-renders this page before a card
 * payment has been confirmed. To keep the checkout mounted through that, the cart
 * is snapshotted on submit and shown (read-only) once the live cart comes back empty.
 */
export default function CartWorkspace({ cart }: { cart: CartSummary }) {
  const [snapshot, setSnapshot] = useState<CartSummary | null>(null);
  const showingSnapshot = cart.items.length === 0 && snapshot !== null;
  const view = showingSnapshot ? snapshot : cart;

  if (view.items.length === 0) {
    return (
      <>
        <PageIntro title="Your cart" />
        <div className="mt-10">
          <EmptyState
            title="Your cart is empty"
            action={<LinkButton href="/products">Browse the catalog</LinkButton>}
          >
            Add a few things you like and they&apos;ll wait here until you&apos;re ready to check out.
          </EmptyState>
        </div>
      </>
    );
  }

  const blocked = view.items.some(
    (item) => !item.product.is_active || item.product.stock_quantity < item.quantity
  );

  return (
    <>
      <PageIntro title="Your cart">
        <span className="tabular">{unitLabel(view.item_count)}</span>, ready when you are.
      </PageIntro>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-start xl:gap-14">
        <section aria-labelledby="cart-lines-heading">
          <h2 id="cart-lines-heading" className="sr-only">
            Items in your cart
          </h2>
          <ul className="divide-y divide-mist border-y border-mist">
            {view.items.map((item) => (
              <CartLine key={item.id} item={item} readOnly={showingSnapshot} />
            ))}
          </ul>
          {!showingSnapshot && (
            <LinkButton href="/products" variant="ghost" className="mt-4 -ml-3">
              Keep shopping
            </LinkButton>
          )}
        </section>

        <aside aria-label="Order summary and checkout" className="lg:sticky lg:top-24">
          <div className="rounded-panel border border-mist bg-paper">
            <OrderSummary total={view.total} itemCount={view.item_count} />
            <div className="border-t border-mist p-6 sm:p-7">
              <CheckoutForm
                blocked={blocked}
                onSubmitStart={() => {
                  // A payment retry submits with the cart already empty; keep the earlier snapshot.
                  if (cart.items.length) setSnapshot(cart);
                }}
              />
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
