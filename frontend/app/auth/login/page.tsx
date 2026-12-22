import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthShell, { getAuthCollage } from "@/components/auth/auth-shell";
import LoginForm from "@/components/auth/login-form";
import { Notice } from "@/components/ui/notice";
import { getSafeRedirectTo } from "@/lib/navigation";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };

type Props = { searchParams: Promise<{ redirectTo?: string | string[]; error?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const redirectTo = getSafeRedirectTo(params.redirectTo);
  if (await getSessionUser()) redirect(redirectTo);

  const products = await getAuthCollage();

  return (
    <AuthShell statement="Pick up where you left off." products={products}>
      <h1 className="type-display text-[clamp(2.6rem,8vw,3.75rem)]">Sign in</h1>
      <p className="mt-4 text-lg text-slate">Your cart, orders, and recommendations are waiting.</p>

      {params.error === "google" && (
        <div className="mt-8">
          <Notice tone="error" title="Google sign-in didn't finish">
            Try again, or sign in with your email and password below.
          </Notice>
        </div>
      )}

      <div className="mt-8">
        <LoginForm redirectTo={redirectTo} />
      </div>
    </AuthShell>
  );
}
