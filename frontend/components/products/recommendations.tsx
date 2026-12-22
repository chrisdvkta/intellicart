import type { Product } from "@/lib/types";
import ProductCard from "./product-card";

type Props = { products: Product[]; title?: string; description?: string };

/** A row of recommended products. Renders nothing when there's nothing to recommend. */
export default function Recommendations({
  products,
  title = "You might also like",
  description = "Matched on materials, use and style from product descriptions.",
}: Props) {
  if (!products.length) return null;

  return (
    <section aria-labelledby="recommendations-title" className="space-y-7">
      <div className="flex flex-col gap-2 border-t border-mist pt-8 md:flex-row md:items-end md:justify-between md:gap-8">
        <h2 id="recommendations-title" className="type-heading text-[clamp(1.6rem,3vw,2.25rem)]">
          {title}
        </h2>
        {description && <p className="max-w-sm text-slate md:text-right">{description}</p>}
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
        {products.slice(0, 8).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
