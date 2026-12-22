import Link from "next/link";
import ProductImage from "@/components/ui/product-image";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import AddToCartButton from "./add-to-cart-button";

const LOW_STOCK = 5;

export function stockHint(product: Pick<Product, "is_active" | "stock_quantity">) {
  if (!product.is_active || product.stock_quantity <= 0) return "Sold out";
  if (product.stock_quantity <= LOW_STOCK) return `Only ${product.stock_quantity} left`;
  return null;
}

/**
 * Catalog tile. The link covers photo, name and price; the quick-add button sits
 * beside it (not inside it) so the link never contains another control.
 */
export default function ProductCard({ product }: { product: Product }) {
  const available = product.is_active && product.stock_quantity > 0;
  const hint = stockHint(product);

  return (
    <article className="group relative">
      <Link
        href={`/products/${product.id}`}
        className="block rounded-card focus-visible:outline-offset-4"
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-haze">
          <ProductImage
            src={product.image_url}
            alt={product.name}
            width={640}
            className={`transition-transform duration-700 ease-out-soft group-hover:scale-[1.04] ${available ? "" : "opacity-60 grayscale"}`}
          />
          {hint && (
            <span
              className={`type-compact absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${
                available ? "bg-paper text-warning" : "bg-graphite text-white"
              }`}
            >
              {hint}
            </span>
          )}
        </div>
        <div className="mt-3.5 flex flex-col gap-0.5 px-0.5 lg:flex-row lg:items-baseline lg:justify-between lg:gap-3">
          <h3 className="line-clamp-2 font-semibold leading-snug text-graphite decoration-ultramarine decoration-2 underline-offset-4 group-hover:underline">
            {product.name}
          </h3>
          <span className="tabular shrink-0 font-medium text-slate">{formatPrice(product.price)}</span>
        </div>
      </Link>
      {available && (
        // Same box as the photo well, so the button lands on the photo's corner.
        <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-[4/5] items-end justify-end p-3">
          <div className="pointer-events-auto">
            <AddToCartButton productId={product.id} available compact label={product.name} />
          </div>
        </div>
      )}
    </article>
  );
}
