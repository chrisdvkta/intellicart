import ProductCard from "./product-card";
import type { Product } from "@/lib/types";

interface Props {
  products: Product[];
}

export default function Recommendations({ products }: Props) {
  if (!products.length) return null;

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#17231e]">Worth a closer look</h2>
          <p className="mt-2 text-sm text-slate-600">Related finds selected from the catalog.</p>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
