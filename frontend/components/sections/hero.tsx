import Link from "next/link";

export default function Hero() {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#dce5de] bg-white lg:grid lg:grid-cols-[1.12fr_0.88fr]">
      <div className="flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
        <p className="mb-5 text-sm font-semibold text-[#205a43]">A better way to shop</p>
        <h1 className="max-w-xl text-[2.6rem] font-semibold leading-[1.08] tracking-[-0.045em] text-[#17231e] sm:text-5xl lg:text-[3.5rem]">
          Find what fits. Shop with confidence.
        </h1>
        <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
          Discover products, find useful recommendations, and keep every order in view.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="#catalog"
              className="inline-flex min-h-12 items-center rounded-lg bg-[#205a43] px-5 font-semibold text-white transition-colors hover:bg-[#174533]"
            >
              Browse products
            </Link>
            <Link
              href="/auth/register"
              className="inline-flex min-h-12 items-center rounded-lg border border-[#d6dfd9] px-5 font-semibold text-slate-800 transition-colors hover:border-[#205a43] hover:text-[#205a43]"
            >
              Create an account
            </Link>
        </div>
      </div>
      <aside className="relative flex min-h-[320px] flex-col justify-center overflow-hidden bg-[#1d4938] px-7 py-9 text-white sm:px-10 lg:min-h-full lg:px-12">
        <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
        <div aria-hidden="true" className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-white/10" />
        <div className="relative">
          <p className="text-sm font-medium text-emerald-100">From discovery to delivery</p>
          <h2 className="mt-3 max-w-sm text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">
            Everything you need, all in one place.
          </h2>
          <div className="mt-8 divide-y divide-white/15">
            <div className="flex items-center gap-4 py-4">
              <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-emerald-100">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.7">
                  <circle cx="10.8" cy="10.8" r="6.3" />
                  <path d="m15.4 15.4 4 4" strokeLinecap="round" />
                </svg>
              </span>
              <div>
                <h3 className="font-semibold">Explore the catalog</h3>
                <p className="mt-0.5 text-sm text-emerald-50/75">Search, filter, and compare products.</p>
              </div>
            </div>
            <div className="flex items-center gap-4 py-4">
              <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-emerald-100">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 7.5h16v11H4z" />
                  <path d="M4 11h16M8 15h3" />
                </svg>
              </span>
              <div>
                <h3 className="font-semibold">Check out your way</h3>
                <p className="mt-0.5 text-sm text-emerald-50/75">Choose from the available payment options.</p>
              </div>
            </div>
            <div className="flex items-center gap-4 py-4">
              <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-emerald-100">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m3.5 8 8.5-4.5L20.5 8v9l-8.5 4.5L3.5 17z" />
                  <path d="m3.8 8.2 8.2 4.3 8.2-4.3M12 12.5v8.7" />
                </svg>
              </span>
              <div>
                <h3 className="font-semibold">Keep up with every order</h3>
                <p className="mt-0.5 text-sm text-emerald-50/75">See order updates from your account.</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </section>
  );
}
