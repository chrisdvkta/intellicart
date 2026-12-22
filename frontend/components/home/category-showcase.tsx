import Link from "next/link";
import ProductImage from "@/components/ui/product-image";
import type { Category } from "@/lib/types";

// One tall tile, one wide tile, two small ones: the grid reads as a composed spread.
const layouts = [
  "col-span-2 aspect-[4/3] lg:col-span-6 lg:row-span-2 lg:aspect-auto",
  "col-span-2 aspect-[16/9] lg:col-span-6 lg:aspect-auto",
  "col-span-1 aspect-square lg:col-span-3 lg:aspect-auto",
  "col-span-1 aspect-square lg:col-span-3 lg:aspect-auto",
];

export default function CategoryShowcase({
  categories,
  counts,
}: {
  categories: Category[];
  counts: Record<number, number>;
}) {
  const shown = categories.slice(0, 4);
  if (!shown.length) return null;

  return (
    <section aria-labelledby="categories-title" className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <h2 id="categories-title" className="type-display text-[clamp(2rem,5vw,3.5rem)]">
          Shop by category
        </h2>
        <p className="max-w-sm text-slate md:text-right">
          Four short shelves, each kept small enough to browse in a minute.
        </p>
      </div>

      <ul className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:h-[600px] lg:grid-cols-12 lg:grid-rows-2">
        {shown.map((category, index) => {
          const count = counts[category.id] ?? 0;
          const large = index === 0;
          return (
            <li key={category.id} className={layouts[index]}>
              <Link
                href={`/?category=${category.id}#catalog`}
                className="group relative flex h-full overflow-hidden rounded-panel bg-graphite text-white"
              >
                <ProductImage
                  src={category.image_url}
                  alt=""
                  width={large ? 1200 : 800}
                  className="absolute inset-0 transition-transform duration-700 ease-out-soft group-hover:scale-[1.04]"
                />
                <span
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
                />
                <span className="relative mt-auto flex w-full items-end justify-between gap-3 p-4 sm:p-6">
                  <span className="min-w-0">
                    <span
                      className={`type-heading block ${large ? "text-[clamp(1.6rem,3.2vw,2.75rem)]" : "text-lg sm:text-2xl"}`}
                    >
                      {category.name}
                    </span>
                    {category.description && (
                      <span
                        className={`mt-1.5 max-w-xs text-sm text-white/75 ${large ? "block" : "hidden sm:block"}`}
                      >
                        {category.description}
                      </span>
                    )}
                  </span>
                  {count > 0 && (
                    <span className="type-compact tabular hidden shrink-0 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold backdrop-blur sm:inline-block">
                      {count} {count === 1 ? "piece" : "pieces"}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
