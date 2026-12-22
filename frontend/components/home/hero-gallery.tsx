"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import CircularGallery, { type GalleryItem } from "@/components/reactbits/CircularGallery";

export type HeroGalleryItem = { id: number; name: string; price: string; image: string };

/** The hero's moment: the real catalog on a curved, draggable wall. */
export default function HeroGallery({ items }: { items: HeroGalleryItem[] }) {
  const router = useRouter();
  const [active, setActive] = useState(0);

  const galleryItems = useMemo<GalleryItem[]>(
    () => items.map((item) => ({ image: item.image, text: item.name, description: item.price, alt: item.name })),
    [items]
  );

  const open = useCallback((_: GalleryItem, index: number) => {
    const item = items[index];
    if (item) router.push(`/products/${item.id}`);
  }, [items, router]);

  const current = items[active] ?? items[0];
  if (!current) return null;

  return (
    <div>
      <div className="h-[400px] sm:h-[460px] lg:h-[500px]">
        <CircularGallery
          items={galleryItems}
          aria-label="Featured products"
          bend={2.2}
          textColor="#ffffff"
          font="600 26px var(--font-archivo), ui-sans-serif, system-ui, sans-serif"
          borderRadius={0.06}
          itemAspect={0.8}
          gap={0.22}
          wave={0.6}
          fadeEdges={0.1}
          shadow={0.35}
          scrollSpeed={1.6}
          scrollEase={0.06}
          snap
          autoScroll={0.35}
          openOnClick={false}
          onItemClick={open}
          onActiveChange={setActive}
        />
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 pb-8 pt-2 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="text-sm text-white/70">Drag or swipe the wall to browse. Tap a photo to open it.</p>
        <Link
          href={`/products/${current.id}`}
          className="group inline-flex items-center gap-3 self-start rounded-full bg-white/10 py-2 pl-4 pr-2 text-sm text-white ring-1 ring-white/20 backdrop-blur transition-colors hover:bg-white/20 focus-visible:outline-white sm:self-auto"
          aria-live="polite"
        >
          <span className="max-w-[14rem] truncate font-semibold">{current.name}</span>
          <span className="tabular rounded-full bg-white px-3 py-1 font-semibold text-ultramarine">{current.price}</span>
        </Link>
      </div>
    </div>
  );
}
