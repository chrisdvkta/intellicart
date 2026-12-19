import Link from "next/link";
import PlasmaBg from "@/components/ui/plasma-bg";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden rounded-[32px] border border-slate-200 bg-gradient-to-br from-white via-emerald-50 to-blue-50 px-6 py-10 shadow-2xl sm:px-12 sm:py-16">
      <PlasmaBg className="opacity-20" />
      <div className="relative grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div className="space-y-6">
          <p className="text-xs uppercase tracking-[0.35em] text-emerald-700">
            find your next favorite
          </p>
          <h1 className="text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
            Good finds. A smoother checkout.
          </h1>
          <p className="max-w-2xl text-lg text-slate-700">
            Browse products, compare availability, and choose a payment method at checkout. Track
            order updates from your account.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="#catalog"
              className="inline-flex min-h-11 items-center rounded-full bg-slate-900 px-5 py-3 text-white transition hover:shadow-xl"
            >
              Explore the catalog
            </Link>
            <Link
              href="/auth/register"
              className="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-5 py-3 text-slate-900 transition hover:border-slate-500"
            >
              Create an account
            </Link>
          </div>
        </div>
        <div className="relative hidden rounded-3xl border border-emerald-100 bg-white/85 p-6 shadow-lg backdrop-blur lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-700">
            Made for easy browsing
          </p>
          <ol className="mt-5 space-y-5">
            <li className="flex gap-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-100 font-semibold text-emerald-800">1</span>
              <div>
                <h2 className="font-semibold text-slate-900">Explore the catalog</h2>
                <p className="text-sm text-slate-600">Search and filter products by category.</p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-100 font-semibold text-emerald-800">2</span>
              <div>
                <h2 className="font-semibold text-slate-900">Review your cart</h2>
                <p className="text-sm text-slate-600">Check quantities and subtotal before checkout.</p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-100 font-semibold text-emerald-800">3</span>
              <div>
                <h2 className="font-semibold text-slate-900">Track your order</h2>
                <p className="text-sm text-slate-600">Find order updates in your account.</p>
              </div>
            </li>
          </ol>
          <Link
            href="#catalog"
            className="mt-6 inline-flex min-h-11 items-center rounded-full border border-emerald-200 px-4 font-semibold text-emerald-800 transition hover:bg-emerald-50"
          >
            Browse products
          </Link>
        </div>
      </div>
    </section>
  );
}
