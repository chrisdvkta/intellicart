"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction } from "@/app/actions/auth";
import PasswordInput from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import type { ActionResult } from "@/lib/types";

const initialState: ActionResult = {};

export default function LoginForm({ redirectTo }: { redirectTo: string }) {
  // loginAction redirects on success, so only errors come back here.
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  // Controlled so the email survives React resetting the form after a failed attempt.
  const [email, setEmail] = useState("");

  return (
    <form action={formAction} className="space-y-5">
      {state.error && <Notice tone="error">{state.error}</Notice>}

      <Field label="Email" htmlFor="login-email">
        <Input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
        />
      </Field>

      <Field label="Password" htmlFor="login-password">
        <PasswordInput id="login-password" name="password" autoComplete="current-password" required />
      </Field>

      <input type="hidden" name="redirectTo" value={redirectTo} />

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>

      <p className="text-center text-sm text-slate">
        New here?{" "}
        <Link
          href={`/auth/register?redirectTo=${encodeURIComponent(redirectTo)}`}
          className="font-semibold text-ultramarine underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
