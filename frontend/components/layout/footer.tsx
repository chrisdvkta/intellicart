import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[#e0e7e2] bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span className="font-medium text-slate-700">IntelliCart</span>
        <span>Discover products. Shop with confidence.</span>
        <div className="flex flex-wrap gap-4">
          <Link href="/#catalog" className="inline-flex min-h-11 items-center hover:text-[#205a43]">
            Browse catalog
          </Link>
          <Link href="/cart" className="inline-flex min-h-11 items-center hover:text-[#205a43]">
            Cart
          </Link>
          <Link href="/orders" className="inline-flex min-h-11 items-center hover:text-[#205a43]">
            Orders
          </Link>
        </div>
      </div>
    </footer>
  );
}
