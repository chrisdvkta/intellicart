import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthShell, { getAuthCollage } from "@/components/auth/auth-shell";
import RegisterForm from "@/components/auth/register-form";
import { getSafeRedirectTo } from "@/lib/navigation";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Create account" };

type Props = { searchParams: Promise<{ redirectTo?: string | string[] }> };

export default async function RegisterPage({ searchParams }: Props) {
  const redirectTo = getSafeRedirectTo((await searchParams).redirectTo);
  if (await getSessionUser()) redirect(redirectTo);

  const products = await getAuthCollage();

  return (
    <AuthShell statement="A shop that learns what you like." products={products}>
      <h1 className="type-display text-[clamp(2.6rem,8vw,3.75rem)]">Create account</h1>
      <p className="mt-4 text-lg text-slate">
        Save your cart across devices, track orders, and get picks that fit what you browse.
      </p>
      <div className="mt-8">
        <RegisterForm redirectTo={redirectTo} />
      </div>
    </AuthShell>
  );
}
