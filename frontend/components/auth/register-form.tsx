"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerAction, ActionResult } from "@/app/actions/auth";
import { useToast } from "@/components/ui/toast-provider";

const initialState: ActionResult = {};

export default function RegisterForm({ redirectTo = "/" }: { redirectTo?: string }) {
  const [state, formAction, isPending] = useActionState(registerAction, initialState);
  const { push } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (state.error) push(state.error, "error");
    if (state.success) {
      push(state.success, "success");
      router.push(state.redirectTo || redirectTo);
    }
  }, [state.error, state.success, state.redirectTo, push, router, redirectTo]);

  return (
    <form action={formAction} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="register-name" className="text-sm text-slate-700">Name</label>
          <input
            id="register-name"
            name="name"
            autoComplete="name"
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none ring-emerald-300/30 focus:border-emerald-400/60 focus:ring-2"
            placeholder="Alex Doe"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="register-email" className="text-sm text-slate-700">Email</label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none ring-emerald-300/30 focus:border-emerald-400/60 focus:ring-2"
            placeholder="you@example.com"
          />
        </div>
      </div>
      <div className="space-y-1">
        <label htmlFor="register-password" className="text-sm text-slate-700">Password</label>
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none ring-emerald-300/30 focus:border-emerald-400/60 focus:ring-2"
          placeholder="••••••••"
        />
      </div>
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <input type="hidden" name="role" value="USER" />
      <button
        disabled={isPending}
        className="min-h-11 w-full rounded-full bg-slate-900 px-4 py-3 font-semibold text-white transition hover:shadow-lg disabled:cursor-wait disabled:opacity-60"
      >
        {isPending ? "Creating account..." : "Create account"}
      </button>
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <p className="text-center text-sm text-slate-700">
        Already registered?{" "}
        <Link
          href={`/auth/login?redirectTo=${encodeURIComponent(redirectTo)}`}
          className="text-emerald-700 hover:text-emerald-600"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
