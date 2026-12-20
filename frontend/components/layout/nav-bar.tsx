import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { getSessionUser } from "@/lib/session";
import { APP_NAME } from "@/lib/config";

export default async function NavBar() {
  const user = await getSessionUser();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#e0e7e2] bg-white">
      <div className="mx-auto max-w-7xl px-5 py-3 sm:px-8">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3 text-lg font-semibold text-slate-900">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#205a43] text-sm font-bold tracking-tight text-white">
              IC
            </span>
            <span className="text-xl font-semibold tracking-tight">{APP_NAME}</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <Link href="/#catalog" className="rounded px-1 py-2 transition-colors hover:text-[#205a43]">
              Catalog
            </Link>
            <Link href="/cart" className="rounded px-1 py-2 transition-colors hover:text-[#205a43]">
              Cart
            </Link>
            <Link href="/orders" className="rounded px-1 py-2 transition-colors hover:text-[#205a43]">
              Orders
            </Link>
            {user?.admin && (
              <Link href="/admin" className="rounded px-1 py-2 transition-colors hover:text-[#205a43]">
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
                  <button className="min-h-11 rounded-lg bg-[#205a43] px-4 font-medium text-white transition-colors hover:bg-[#174533]">
                    Logout
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="inline-flex min-h-11 items-center rounded-lg border border-[#d6dfd9] px-2 text-sm font-medium text-slate-800 transition-colors hover:border-[#205a43] sm:px-4"
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/register"
                  className="inline-flex min-h-11 items-center rounded-lg bg-[#205a43] px-2 text-sm font-medium text-white transition-colors hover:bg-[#174533] sm:px-4"
                >
                  <span className="sm:hidden">Join</span>
                  <span className="hidden sm:inline">Create account</span>
                </Link>
              </>
            )}
          </div>
        </div>

        <nav
          aria-label="Mobile primary"
          className="mt-3 flex items-center justify-around border-t border-slate-100 pt-2 text-sm font-medium text-slate-600 md:hidden"
        >
          <Link href="/#catalog" className="inline-flex min-h-11 items-center rounded px-3 transition-colors hover:text-[#205a43]">
            Catalog
          </Link>
          <Link href="/cart" className="inline-flex min-h-11 items-center rounded px-3 transition-colors hover:text-[#205a43]">
            Cart
          </Link>
          <Link href="/orders" className="inline-flex min-h-11 items-center rounded px-3 transition-colors hover:text-[#205a43]">
            Orders
          </Link>
          {user?.admin && (
            <Link href="/admin" className="inline-flex min-h-11 items-center rounded px-3 transition-colors hover:text-[#205a43]">
              Admin
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
