"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { registerAction } from "@/app/actions/auth";
import PasswordInput from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import type { ActionResult } from "@/lib/types";

const initialState: ActionResult = {};

export default function RegisterForm({ redirectTo }: { redirectTo: string }) {
  // registerAction signs the new account in and redirects; only errors come back here.
  const [state, formAction, pending] = useActionState(registerAction, initialState);
  // Controlled so these survive React resetting the form after a failed attempt.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  return (
    <form action={formAction} className="space-y-5">
      {state.error && <Notice tone="error">{state.error}</Notice>}

      <Field label="Name" htmlFor="register-name">
        <Input
          id="register-name"
          name="name"
          autoComplete="name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </Field>

      <Field label="Email" htmlFor="register-email">
        <Input
          id="register-email"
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

      <Field label="Password" htmlFor="register-password" hint={<span id="register-password-hint">At least 8 characters.</span>}>
        <PasswordInput
          id="register-password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
          aria-describedby="register-password-hint"
        />
      </Field>

      <input type="hidden" name="redirectTo" value={redirectTo} />

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>

      <p className="text-center text-sm text-slate">
        Already have an account?{" "}
        <Link
          href={`/auth/login?redirectTo=${encodeURIComponent(redirectTo)}`}
          className="font-semibold text-ultramarine underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
