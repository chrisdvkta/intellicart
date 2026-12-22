"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { cancelOrderAction } from "@/app/actions/order";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast-provider";

/** Two-step cancel: the first press asks, the second cancels. */
export default function CancelOrderButton({ orderId }: { orderId: number }) {
  const router = useRouter();
  const { push } = useToast();
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const keepRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasConfirming = useRef(false);

  // Move focus into the question when it opens, and back to the trigger when it closes.
  useEffect(() => {
    if (confirming) keepRef.current?.focus();
    else if (wasConfirming.current) triggerRef.current?.focus();
    wasConfirming.current = confirming;
  }, [confirming]);

  const cancel = () =>
    startTransition(async () => {
      const result = await cancelOrderAction(orderId);
      if (result.needsAuth) {
        router.push("/auth/login?redirectTo=%2Forders");
        return;
      }
      if (result.error) {
        push(result.error, "error");
        setConfirming(false);
      } else if (result.success) {
        push(result.success, "success");
      }
    });

  if (!confirming) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate">You can cancel until the order starts processing.</p>
        <Button ref={triggerRef} variant="danger" size="sm" onClick={() => setConfirming(true)}>
          Cancel order
        </Button>
      </div>
    );
  }

  return (
    <div role="group" aria-labelledby={`cancel-${orderId}-question`} className="flex flex-wrap items-center justify-between gap-3">
      <p id={`cancel-${orderId}-question`} className="text-sm font-semibold">
        Cancel order <span className="tabular">#{orderId}</span>? This can&apos;t be undone.
      </p>
      <div className="flex gap-2">
        <Button ref={keepRef} variant="ghost" size="sm" disabled={pending} onClick={() => setConfirming(false)}>
          Keep order
        </Button>
        <Button variant="danger" size="sm" disabled={pending} onClick={cancel}>
          {pending ? "Cancelling…" : "Yes, cancel order"}
        </Button>
      </div>
    </div>
  );
}
