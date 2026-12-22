"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/orders", label: "Orders" },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin">
      <ul className="grid grid-cols-4 gap-1 rounded-full border border-mist bg-paper p-1 sm:inline-flex">
        {links.map(({ href, label }) => {
          const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-full px-1 py-2 text-center text-[0.8rem] font-semibold sm:px-4 sm:text-sm transition-colors ${
                  active ? "bg-ultramarine text-white" : "text-slate hover:bg-haze hover:text-graphite"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
