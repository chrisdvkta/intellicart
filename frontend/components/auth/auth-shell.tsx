import type { ReactNode } from "react";
import ProductImage from "@/components/ui/product-image";
import type { Product } from "@/lib/types";
import { catalogService } from "@/services/catalog-service";

/** A few catalog photos for the auth panel. The forms work fine without them. */
export async function getAuthCollage(): Promise<Product[]> {
  try {
    const products = await catalogService().listProducts();
    return products.filter((product) => product.image_url).slice(0, 4);
  } catch {
    return [];
  }
}

type Props = {
  /** The large line on the blue panel (desktop only). */
  statement: string;
  products: Product[];
  children: ReactNode;
};

/** Split layout for sign in and register: a blue gallery panel beside the form. */
export default function AuthShell({ statement, products, children }: Props) {
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-20 pt-8 sm:px-8 sm:pt-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:pb-24">
      <aside
        aria-hidden
        className="relative hidden min-h-[42rem] flex-col overflow-hidden rounded-panel bg-ultramarine p-10 text-white lg:flex xl:p-12"
      >
        <p className="type-display max-w-[11ch] text-[clamp(3rem,4.6vw,4.6rem)]">{statement}</p>

        {products.length > 0 && (
          <div className="-mb-24 mt-auto grid grid-cols-2 gap-4 pt-12">
            {products.map((product, index) => (
              <figure key={product.id} className={index % 2 === 1 ? "translate-y-10" : ""}>
                <div className="aspect-[4/5] overflow-hidden rounded-card bg-haze">
                  <ProductImage src={product.image_url} alt="" width={480} className="mix-blend-multiply" />
                </div>
                <figcaption className="mt-2.5 truncate text-sm text-white/80">{product.name}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </aside>

      <div className="flex items-center">
        <div className="mx-auto w-full max-w-md lg:py-10">{children}</div>
      </div>
    </div>
  );
}
