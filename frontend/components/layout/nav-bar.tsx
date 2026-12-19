import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { getSessionUser } from "@/lib/session";
import { APP_NAME } from "@/lib/config";

export default async function NavBar() {
  const user = await getSessionUser();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-emerald-100 text-emerald-700">
              IC
            </span>
            <div className="leading-tight">
              <div className="text-sm uppercase tracking-[0.2em] text-emerald-600">
                curated
              </div>
              <div className="text-xl font-semibold">{APP_NAME}</div>
            </div>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-6 text-sm text-slate-700 md:flex">
            <Link href="/#catalog" className="rounded px-1 py-2 transition hover:text-slate-900">
              Catalog
            </Link>
            <Link href="/cart" className="rounded px-1 py-2 transition hover:text-slate-900">
              Cart
            </Link>
            <Link href="/orders" className="rounded px-1 py-2 transition hover:text-slate-900">
              Orders
            </Link>
            {user?.admin && (
              <Link href="/admin" className="rounded px-1 py-2 transition hover:text-slate-900">
                Admin
              </Link>
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-2 text-sm sm:gap-3">
            {user ? (
              <>
                <span className="hidden text-slate-600 sm:inline">
                  {user.email} {user.admin ? "(admin)" : ""}
                </span>
                <form action={logoutAction}>
                  <button className="min-h-11 rounded-full bg-slate-900 px-4 text-white transition hover:shadow-lg">
                    Logout
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="inline-flex min-h-11 items-center rounded-full border border-slate-200 px-2 text-slate-800 transition hover:border-slate-400 sm:px-4"
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/register"
                  className="inline-flex min-h-11 items-center rounded-full bg-emerald-500 px-2 text-white transition hover:shadow-lg sm:px-4"
                >
                  Join
                </Link>
              </>
            )}
          </div>
        </div>

        <nav
          aria-label="Mobile primary"
          className="mt-3 flex items-center justify-around border-t border-slate-100 pt-2 text-sm text-slate-700 md:hidden"
        >
          <Link href="/#catalog" className="inline-flex min-h-11 items-center rounded px-3 transition hover:text-slate-900">
            Catalog
          </Link>
          <Link href="/cart" className="inline-flex min-h-11 items-center rounded px-3 transition hover:text-slate-900">
            Cart
          </Link>
          <Link href="/orders" className="inline-flex min-h-11 items-center rounded px-3 transition hover:text-slate-900">
            Orders
          </Link>
          {user?.admin && (
            <Link href="/admin" className="inline-flex min-h-11 items-center rounded px-3 transition hover:text-slate-900">
              Admin
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
