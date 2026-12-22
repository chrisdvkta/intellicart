"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";

/** Re-runs the current page's server render. */
export default function RetryButton({ label = "Try again" }: { label?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button variant="secondary" size="sm" disabled={pending} onClick={() => startTransition(() => router.refresh())}>
      {pending ? "Trying again…" : label}
    </Button>
  );
}
