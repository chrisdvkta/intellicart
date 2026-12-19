import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-8 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <span>IntelliCart — discover products and follow your orders.</span>
        <div className="flex flex-wrap gap-4">
          <Link href="/#catalog" className="inline-flex min-h-11 items-center hover:text-slate-900">
            Browse catalog
          </Link>
          <Link href="/cart" className="inline-flex min-h-11 items-center hover:text-slate-900">
            Cart
          </Link>
          <Link href="/orders" className="inline-flex min-h-11 items-center hover:text-slate-900">
            Orders
          </Link>
        </div>
      </div>
    </footer>
  );
}
