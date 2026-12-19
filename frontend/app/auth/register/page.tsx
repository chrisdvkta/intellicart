import RegisterForm from "@/components/auth/register-form";
import PlasmaBg from "@/components/ui/plasma-bg";
import { getSafeRedirectTo } from "@/lib/navigation";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string | string[] }>;
}) {
  const { redirectTo } = await searchParams;

  return (
    <div className="relative isolate mx-auto max-w-xl space-y-6 overflow-hidden rounded-[28px] border border-slate-200 bg-white/90 p-6 shadow-xl">
      <PlasmaBg className="opacity-20" />
      <div className="relative space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-700">Create account</p>
          <h1 className="text-3xl font-semibold text-slate-900">Join IntelliCart</h1>
          <p className="text-slate-600">Register a user account and start building your bag.</p>
        </div>
        <RegisterForm redirectTo={getSafeRedirectTo(redirectTo)} />
      </div>
    </div>
  );
}
