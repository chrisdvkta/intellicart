import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { getSessionToken, getSessionUser } from "@/lib/session";
import { APP_NAME } from "@/lib/site";
import { cartService } from "@/services/cart-service";
import MainNav from "./main-nav";

const getCartCount = async () => {
  const token = await getSessionToken();
  if (!token) return 0;
  try {
    return (await cartService(token).getCart()).item_count;
  } catch {
    return 0;
  }
};

export default async function SiteHeader() {
  const [user, cartCount] = await Promise.all([getSessionUser(), getCartCount()]);

  return (
    <header className="sticky top-0 z-50 border-b border-mist/70 bg-chalk/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5 sm:px-8">
        <Link
          href="/"
          className="type-display shrink-0 text-[1.35rem] leading-none tracking-[-0.04em] text-graphite"
        >
          {APP_NAME}
        </Link>

        <div className="ml-auto flex min-w-0 justify-end md:ml-0 md:flex-1 md:justify-center">
          <MainNav cartCount={cartCount} isAdmin={Boolean(user?.admin)} />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <form action={logoutAction} className="flex items-center gap-3">
              <span className="hidden max-w-44 truncate text-sm text-slate lg:block" title={user.email}>
                {user.email}
              </span>
              <button className="h-10 rounded-full border border-mist bg-paper px-3 text-sm font-semibold transition-colors hover:border-graphite sm:px-4">
                Sign out
              </button>
            </form>
          ) : (
            <>
              <Link href="/auth/login" className="h-10 content-center rounded-full px-3 text-sm font-semibold hover:bg-haze sm:px-4">
                Sign in
              </Link>
              <Link
                href="/auth/register"
                className="hidden h-10 content-center rounded-full bg-graphite px-4 sm:block text-sm font-semibold text-white transition-colors hover:bg-ultramarine"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
