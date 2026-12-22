"use client";

import { startTransition, useActionState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast-provider";
import type { ActionResult } from "@/lib/types";

type FormAction = (prev: ActionResult, formData: FormData) => Promise<ActionResult>;

/** Toast an action's result and refresh server data when it worked. */
const useReport = () => {
  const router = useRouter();
  const { push } = useToast();
  return (result: ActionResult) => {
    if (result.ok) {
      if (result.success) push(result.success, "success");
      router.refresh();
    } else if (result.error) {
      push(result.error, "error");
    }
    return result;
  };
};

/**
 * useActionState for admin forms: toasts, refreshes, then calls onSuccess.
 * Submits through onSubmit rather than the form's action prop so React doesn't
 * reset the fields when the API rejects the input.
 */
export function useAdminForm(action: FormAction, onSuccess?: () => void) {
  const report = useReport();
  const [state, dispatch, pending] = useActionState(async (prev: ActionResult, formData: FormData) => {
    const result = report(await action(prev, formData));
    if (result.ok) onSuccess?.();
    return result;
  }, {} as ActionResult);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => dispatch(formData));
  };

  return { state, pending, onSubmit };
}

/** useTransition for one-off admin buttons (delete, status changes). */
export function useAdminCommand() {
  const report = useReport();
  const [pending, startTransition] = useTransition();
  const run = (command: () => Promise<ActionResult>, confirmMessage?: string) => {
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    startTransition(async () => {
      report(await command());
    });
  };
  return [pending, run] as const;
}
