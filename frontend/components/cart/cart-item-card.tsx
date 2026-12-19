"use client";

import { useTransition } from "react";
import Image from "next/image";
import { updateCartItemAction, removeCartItemAction } from "@/app/actions/cart";
import { useToast } from "@/components/ui/toast-provider";

export type CartLine = {
  id: number;
  name: string;
  productId: number;
  quantity: number;
  price: number;
  image?: string | null;
};

interface Props {
  line: CartLine;
}

export default function CartItemCard({ line }: Props) {
  const [pending, startTransition] = useTransition();
  const { push } = useToast();

  const update = (quantity: number) =>
    startTransition(async () => {
      try {
        await updateCartItemAction(line.id, quantity);
        push("Cart updated", "success");
      } catch (error) {
        push(
          error instanceof Error ? error.message : "Unable to update your cart.",
          "error"
        );
      }
    });

  const remove = () =>
    startTransition(async () => {
      try {
        await removeCartItemAction(line.id);
        push("Removed from cart", "success");
      } catch (error) {
        push(
          error instanceof Error ? error.message : "Unable to remove this item.",
          "error"
        );
      }
    });

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-white/5">
        <Image src={line.image || "/placeholder.png"} alt={line.name} fill className="object-cover" sizes="80px" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <p className="line-clamp-2 min-w-0 text-base font-semibold text-slate-900">{line.name}</p>
          <span className="shrink-0 text-sm text-emerald-700">${line.price.toFixed(2)}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <button
            onClick={() => update(line.quantity - 1)}
            disabled={pending || line.quantity <= 1}
            aria-label="Decrease quantity"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-slate-200 hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            −
          </button>
          <span className="text-slate-900">{line.quantity}</span>
          <button
            onClick={() => update(line.quantity + 1)}
            disabled={pending}
            aria-label="Increase quantity"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-slate-200 hover:border-slate-400 disabled:cursor-wait disabled:opacity-50"
          >
            +
          </button>
          <button
            onClick={remove}
            disabled={pending}
            aria-label={`Remove ${line.name} from cart`}
            className="ml-1 inline-flex min-h-11 items-center px-2 text-xs text-red-700 hover:text-red-600 disabled:cursor-wait disabled:opacity-50"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}
