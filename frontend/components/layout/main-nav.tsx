"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import PillNav, { type PillNavItem } from "@/components/reactbits/PillNav";

type Props = { cartCount: number; isAdmin: boolean };

const NARROW = "(max-width: 767px)";
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** PillNav's own width measurement runs before the header settles, so decide by breakpoint. */
const useNarrow = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(NARROW).matches, () => false);

export default function MainNav({ cartCount, isAdmin }: Props) {
  const pathname = usePathname();
  const narrow = useNarrow();
  const items: PillNavItem[] = [
    { label: "Shop", href: "/" },
    { label: cartCount ? `Cart (${cartCount})` : "Cart", href: "/cart", ariaLabel: `Cart, ${cartCount} items` },
    { label: "Orders", href: "/orders" },
    ...(isAdmin ? [{ label: "Admin", href: "/admin" }] : []),
  ];
  // The most specific matching link is the active one ("/admin/products" over "/").
  const activeHref =
    items
      .map((item) => item.href ?? "")
      .filter((href) => href === "/" ? pathname === "/" : pathname.startsWith(href))
      .sort((a, b) => b.length - a.length)[0] ?? "";

  return (
    <PillNav
      items={items}
      activeHref={activeHref}
      linkComponent={Link}
      theme="light"
      layout="joined"
      size="sm"
      surface="solid"
      hoverEffect="glide"
      indicator="pill"
      highlightColor="#2b3bff"
      highlightTextColor="#ffffff"
      barColor="#ffffff"
      textColor="#23252d"
      collapse={narrow ? "always" : "never"}
      ariaLabel="Primary"
    />
  );
}
