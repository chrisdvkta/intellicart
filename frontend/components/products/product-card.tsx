import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import AddToCartButton from "./add-to-cart-button";

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#e0e7e2] bg-white transition-colors hover:border-[#bccdc1]">
      <div className="relative h-56 w-full overflow-hidden bg-[#eef2ee]">
        <Image
          src={product.image_url || "/placeholder.png"}
          alt={product.name}
          fill
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900 line-clamp-2">
            <Link href={`/products/${product.id}`} className="transition-colors hover:text-[#205a43]">
              {product.name}
            </Link>
          </h3>
          <span className="shrink-0 text-sm font-semibold text-[#205a43]">
            ${product.price.toFixed(2)}
          </span>
        </div>
        <p className="text-sm text-slate-600 line-clamp-2">{product.description}</p>
        <div className="mt-auto flex items-center justify-between">
          <div className="text-xs font-medium text-slate-500">
            {product.stock_quantity > 0 ? `${product.stock_quantity} left` : "Sold out"}
          </div>
          <AddToCartButton
            productId={product.id}
            compact
            available={product.is_active && product.stock_quantity > 0}
          />
        </div>
      </div>
    </article>
  );
}
