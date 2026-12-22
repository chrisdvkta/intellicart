import Link from "next/link";
import { APP_NAME } from "@/lib/site";

const links = [
  { href: "/", label: "Shop" },
  { href: "/cart", label: "Cart" },
  { href: "/orders", label: "Orders" },
];

export default function Footer() {
  return (
    <footer className="mt-24 bg-graphite text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1fr_auto]">
        <div>
          <p className="type-display text-[clamp(2.5rem,8vw,6rem)] text-white/95">{APP_NAME}</p>
          <p className="mt-4 max-w-md text-white/60">
            Objects for focused days. Recommendations are matched on product text with TF-IDF and cosine
            similarity, and they update as the catalog changes.
          </p>
        </div>
        <nav aria-label="Footer" className="flex gap-6 self-end text-sm font-medium text-white/70">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-white">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
