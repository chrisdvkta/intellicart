"use client";

import { useState } from "react";
import CountUp from "@/components/reactbits/CountUp";
import { formatPrice } from "@/lib/format";

const money = { prefix: "$", separator: ",", decimals: 2 } as const;

/**
 * Subtotal and total. Both start at the value they arrived with and count to the
 * new value when the cart changes, so a quantity change visibly lands on the total.
 */
export default function OrderSummary({ total, itemCount }: { total: number; itemCount: number }) {
  // Seed CountUp with the first value so the page doesn't count up from zero on load.
  const [initialTotal] = useState(total);

  return (
    <div className="p-6 sm:p-7">
      <h2 className="type-heading text-xl">Order summary</h2>

      <dl className="mt-5 space-y-3 text-[0.95rem]">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-slate">
            Subtotal (<span className="tabular">{itemCount}</span> {itemCount === 1 ? "item" : "items"})
          </dt>
          <dd className="tabular font-semibold" aria-hidden>
            <CountUp {...money} from={initialTotal} to={total} duration={0.7} trigger="load" />
          </dd>
          <dd className="sr-only">{formatPrice(total)}</dd>
        </div>
      </dl>

      <div className="mt-6 flex items-end justify-between gap-4 border-t border-dashed border-mist pt-5">
        <p className="pb-1 font-semibold">Total</p>
        <p className="sr-only" aria-live="polite" aria-atomic>
          Total {formatPrice(total)}
        </p>
        {/* The counting digits are hidden from screen readers; the live region above announces the settled value. */}
        <p aria-hidden className="type-display tabular text-[2.6rem] leading-none text-ultramarine">
          <CountUp {...money} from={initialTotal} to={total} duration={0.9} easing="expo" trigger="load" />
        </p>
      </div>
    </div>
  );
}
