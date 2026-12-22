"use client";

import { usePathname } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/button";

/** Shown in place of any admin page to visitors without an admin session. */
export default function AdminSignIn({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const login = `/auth/login?redirectTo=${encodeURIComponent(pathname)}`;

  return (
    <EmptyState
      title="Admins only"
      action={
        <>
          <LinkButton href={login}>{signedIn ? "Switch account" : "Sign in"}</LinkButton>
          <LinkButton href="/" variant="secondary">
            Back to the shop
          </LinkButton>
        </>
      }
    >
      {signedIn
        ? "This account can't manage the shop. Sign in with an admin account to continue."
        : "Sign in with an admin account to manage products, categories, and orders."}
    </EmptyState>
  );
}
