import Link from "next/link";
import ProductImage from "@/components/ui/product-image";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

/** Explains the recommender with a live example from the catalog. */
export default function HowPicksWork({ seed, matches }: { seed: Product; matches: Product[] }) {
  if (!matches.length) return null;

  return (
    <section aria-labelledby="picks-title" className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28">
      <div className="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-panel border border-mist bg-paper lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="flex flex-col justify-between gap-8 p-6 sm:p-10 lg:p-12">
          <h2 id="picks-title" className="type-display text-[clamp(1.9rem,4vw,3rem)]">
            How the picks are made
          </h2>
          <div className="max-w-lg space-y-4 text-slate">
            <p>
              Each product&apos;s name and description become a TF-IDF vector: a weighted list of the words that set
              it apart from the rest of the catalog.
            </p>
            <p>
              Open a product and every other piece is ranked by cosine similarity to it. Your cart works the same
              way, seeded by the last thing you added.
            </p>
          </div>
        </div>

        <div className="border-t border-mist bg-haze/60 p-6 sm:p-10 lg:border-l lg:border-t-0 lg:p-12">
          <p className="text-sm font-semibold text-graphite">
            Open the{" "}
            <Link href={`/products/${seed.id}`} className="text-ultramarine underline-offset-4 hover:underline">
              {seed.name}
            </Link>{" "}
            and these come next:
          </p>
          <ol className="mt-5 space-y-3">
            {matches.map((product, index) => (
              <li key={product.id}>
                <Link
                  href={`/products/${product.id}`}
                  className="group flex items-center gap-4 rounded-card border border-mist bg-paper p-2.5 pr-5 transition-colors hover:border-graphite"
                >
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-[12px] bg-haze sm:size-[4.5rem]">
                    <ProductImage src={product.image_url} alt="" width={160} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="type-compact block text-xs font-semibold text-slate">
                      Match <span className="tabular">{index + 1}</span>
                    </span>
                    <span className="block truncate font-semibold">{product.name}</span>
                  </span>
                  <span className="tabular shrink-0 text-sm font-medium text-slate">{formatPrice(product.price)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
