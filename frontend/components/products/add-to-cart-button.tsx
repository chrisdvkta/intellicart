"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { addToCartAction } from "@/app/actions/cart";
import ClickSpark from "@/components/reactbits/ClickSpark";
import { buttonClasses } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast-provider";

type Props = {
  productId: number;
  available?: boolean;
  size?: "md" | "lg";
  /** Round icon button for product tiles. Needs `label` for its accessible name. */
  compact?: boolean;
  /** Product name, used in the compact button's accessible name. */
  label?: string;
  className?: string;
};

const SPARK_COLORS = ["#2b3bff", "#c9c2ff", "#1c27c9"];

function PlusIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-5" fill="none" aria-hidden>
      <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function AddToCartButton({
  productId,
  available = true,
  size = "md",
  compact = false,
  label,
  className = "",
}: Props) {
  const [pending, startTransition] = useTransition();
  const { push } = useToast();
  const router = useRouter();
  const pathname = usePathname();

  const handleAdd = () => {
    startTransition(async () => {
      const result = await addToCartAction(productId, 1);
      if (result.needsAuth) {
        router.push(`/auth/login?redirectTo=${encodeURIComponent(pathname || "/")}`);
        return;
      }
      if (result.error) {
        push(result.error, "error");
        return;
      }
      push(result.success ?? "Added to cart", "success");
      router.refresh();
    });
  };

  if (compact) {
    if (!available) return null;
    return (
      <ClickSpark
        sparkColor={SPARK_COLORS}
        sparkCount={9}
        sparkRadius={26}
        sparkSize={10}
        className={`!h-auto !w-auto ${className}`}
      >
        <button
          type="button"
          onClick={handleAdd}
          disabled={pending}
          aria-label={pending ? `Adding ${label ?? "item"} to cart` : `Add ${label ?? "item"} to cart`}
          className="grid size-11 place-items-center rounded-full bg-paper text-graphite shadow-[0_6px_18px_-8px_rgb(35_37_45/0.45)] transition-[background-color,color,transform] duration-200 ease-out-soft hover:bg-ultramarine hover:text-white active:scale-[0.92] disabled:opacity-60"
        >
          {pending ? (
            <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden />
          ) : (
            <PlusIcon />
          )}
        </button>
      </ClickSpark>
    );
  }

  return (
    <ClickSpark
      sparkColor={SPARK_COLORS}
      sparkCount={10}
      sparkRadius={size === "lg" ? 48 : 36}
      sparkSize={size === "lg" ? 14 : 11}
      disabled={!available}
      className={`!h-auto ${className}`}
    >
      <button
        type="button"
        onClick={handleAdd}
        disabled={pending || !available}
        aria-live="polite"
        className={buttonClasses(available ? "primary" : "secondary", size, "w-full")}
      >
        {!available ? "Sold out" : pending ? "Adding…" : "Add to cart"}
      </button>
    </ClickSpark>
  );
}
