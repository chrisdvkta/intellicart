"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { removeCartItemAction, updateCartItemAction } from "@/app/actions/cart";
import ProductImage from "@/components/ui/product-image";
import { useToast } from "@/components/ui/toast-provider";
import { formatPrice } from "@/lib/format";
import type { ActionResult, CartItem } from "@/lib/types";

const stepperButton =
  "grid size-11 place-items-center rounded-full text-graphite transition-colors duration-150 hover:bg-haze disabled:pointer-events-none disabled:opacity-35";

function stockWarning(item: CartItem, quantity: number) {
  const { product } = item;
  if (!product.is_active) return "No longer sold. Remove it to check out.";
  if (product.stock_quantity <= 0) return "Out of stock. Remove it to check out.";
  if (product.stock_quantity < quantity) return `Only ${product.stock_quantity} left. Lower the quantity to check out.`;
  return null;
}

export default function CartLine({ item, readOnly = false }: { item: CartItem; readOnly?: boolean }) {
  const router = useRouter();
  const { push } = useToast();
  const [pending, startTransition] = useTransition();
  const [quantity, setOptimisticQuantity] = useOptimistic(item.quantity);

  const { product } = item;
  const href = `/products/${product.id}`;
  const warning = stockWarning(item, quantity);
  const maxQuantity = Math.max(product.stock_quantity, item.quantity);
  const disabled = pending || readOnly;

  const report = (result: ActionResult) => {
    if (result.needsAuth) {
      router.push("/auth/login?redirectTo=%2Fcart");
      return;
    }
    if (result.error) push(result.error, "error");
    else if (result.success) push(result.success, "success");
  };

  // The actions revalidate the layout, so the refreshed cart arrives with their
  // response; the transition stays pending (and the row disabled) until it does.
  const changeQuantity = (next: number) =>
    startTransition(async () => {
      setOptimisticQuantity(next);
      report(await updateCartItemAction(item.id, next));
    });

  const remove = () =>
    startTransition(async () => {
      report(await removeCartItemAction(item.id));
    });

  return (
    <li
      aria-busy={pending}
      className={`grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 gap-y-4 py-6 transition-opacity duration-200 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:gap-x-6 ${pending ? "opacity-60" : ""}`}
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className="block aspect-square overflow-hidden rounded-card bg-haze sm:row-span-2"
      >
        <ProductImage src={product.image_url} alt="" width={320} className="mix-blend-multiply" />
      </Link>

      <div className="min-w-0">
        <h3 className="type-heading text-lg sm:text-xl">
          <Link href={href} className="rounded-sm hover:text-ultramarine">
            {product.name}
          </Link>
        </h3>
        <p className="tabular mt-1 text-sm text-slate">{formatPrice(item.unit_price)} each</p>
        {warning && (
          <p className="mt-2 flex items-start gap-1.5 text-sm font-medium text-warning">
            <svg aria-hidden viewBox="0 0 16 16" className="mt-0.5 size-4 shrink-0" fill="currentColor">
              <path d="M8 1.5a1 1 0 0 1 .87.5l6 10.5A1 1 0 0 1 14 14H2a1 1 0 0 1-.87-1.5l6-10.5A1 1 0 0 1 8 1.5Zm0 4a.75.75 0 0 0-.75.75v3a.75.75 0 0 0 1.5 0v-3A.75.75 0 0 0 8 5.5Zm0 6.75a.85.85 0 1 0 0-1.7.85.85 0 0 0 0 1.7Z" />
            </svg>
            {warning}
          </p>
        )}
      </div>

      <p className="tabular hidden text-right text-lg font-semibold sm:block">
        <span className="sr-only">Line total </span>
        {formatPrice(item.unit_price * quantity)}
      </p>

      <div className="col-span-2 flex items-center gap-2 sm:col-start-2 sm:self-end sm:justify-between">
        <div
          role="group"
          aria-label={`Quantity of ${product.name}`}
          className="inline-flex items-center rounded-full border border-mist bg-paper"
        >
          <button
            type="button"
            className={stepperButton}
            onClick={() => changeQuantity(quantity - 1)}
            disabled={disabled || quantity <= 1}
            aria-label={`Decrease quantity of ${product.name}`}
          >
            <svg aria-hidden viewBox="0 0 16 16" className="size-4" stroke="currentColor" strokeWidth="1.8">
              <path d="M3.5 8h9" />
            </svg>
          </button>
          <output aria-live="polite" className="tabular w-8 text-center font-semibold">
            {quantity}
          </output>
          <button
            type="button"
            className={stepperButton}
            onClick={() => changeQuantity(quantity + 1)}
            disabled={disabled || quantity >= maxQuantity || !product.is_active}
            aria-label={`Increase quantity of ${product.name}`}
          >
            <svg aria-hidden viewBox="0 0 16 16" className="size-4" stroke="currentColor" strokeWidth="1.8">
              <path d="M3.5 8h9M8 3.5v9" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          onClick={remove}
          disabled={disabled}
          className="h-11 rounded-full px-4 text-sm font-semibold text-slate transition-colors hover:bg-haze hover:text-danger disabled:pointer-events-none disabled:opacity-40"
        >
          Remove<span className="sr-only"> {product.name}</span>
        </button>

        <p className="tabular ml-auto text-lg font-semibold sm:hidden">
          <span className="sr-only">Line total </span>
          {formatPrice(item.unit_price * quantity)}
        </p>
      </div>
    </li>
  );
}
