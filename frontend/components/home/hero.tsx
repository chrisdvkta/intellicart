import SplitText from "@/components/reactbits/SplitText";
import { buttonClasses } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import HeroGallery, { type HeroGalleryItem } from "./hero-gallery";

const galleryImage = (src: string) => {
  if (!src.startsWith("https://images.unsplash.com/")) return src;
  const url = new URL(src);
  url.searchParams.set("w", "900");
  return url.toString();
};

export default function Hero({
  products,
  categoryCount,
}: {
  products: Product[];
  categoryCount: number;
}) {
  const items: HeroGalleryItem[] = products
    .filter((product) => product.image_url)
    .map((product) => ({
      id: product.id,
      name: product.name,
      price: formatPrice(product.price),
      image: galleryImage(product.image_url),
    }));

  return (
    <section aria-labelledby="hero-title" className="px-2 pt-2 sm:px-3 sm:pt-3">
      <div className="relative isolate overflow-hidden rounded-panel bg-ultramarine text-white">
        {/* Soft light falling across the blue wall, so it reads as a room rather than a flat fill. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(120%_70%_at_15%_0%,rgb(255_255_255/0.16),transparent_60%),radial-gradient(80%_60%_at_100%_100%,rgb(28_39_201/0.9),transparent_70%)]"
        />

        <div className="mx-auto max-w-7xl px-5 pt-12 sm:px-8 sm:pt-16 lg:pt-20">
          <h1 id="hero-title" className="type-display text-[clamp(2.6rem,9.6vw,7.75rem)] text-white">
            <SplitText
              tag="span"
              text="Objects for focused days"
              splitType="words, chars"
              effect="rise"
              mask
              trigger="load"
              delay={22}
              duration={1.1}
              textAlign="left"
            />
          </h1>
          <div className="mt-8 flex flex-col gap-7 sm:mt-10 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-md text-lg leading-relaxed text-white/80">
              A small shop of desk, carry and home pieces, with recommendations matched to whatever you&apos;re
              looking at.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 lg:flex-row-reverse">
              <a href="#catalog" className={buttonClasses("inverse", "lg")}>
                Shop the catalog
              </a>
              {products.length > 0 && categoryCount > 0 && (
                <p className="type-compact text-sm text-white/65">
                  <span className="tabular">{products.length}</span> pieces in{" "}
                  <span className="tabular">{categoryCount}</span> categories
                </p>
              )}
            </div>
          </div>
        </div>

        {items.length > 0 && <HeroGallery items={items} />}
        {items.length === 0 && <div className="h-16" />}
      </div>
    </section>
  );
}
