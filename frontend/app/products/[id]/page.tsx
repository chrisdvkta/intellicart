import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";
import AddToCartButton from "@/components/products/add-to-cart-button";
import ProductCard from "@/components/products/product-card";
import Recommendations from "@/components/products/recommendations";
import PlasmaBg from "@/components/ui/plasma-bg";
import { catalogService } from "@/services/catalog-service";
import { HttpError } from "@/lib/http-client";
import type { Product } from "@/lib/types";

const fetchProduct = async (id: number) => {
  const api = catalogService();
  let product: Product;
  try {
    product = await api.getProduct(id);
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) {
      return { status: "missing" as const };
    }
    console.error("Could not load product details", error);
    return { status: "unavailable" as const };
  }

  const [siblingsResult, recommendationsResult] = await Promise.allSettled([
    api.listProducts(),
    api.getRecommendations(id, 6),
  ]);
  if (siblingsResult.status === "rejected") {
    console.error("Could not load related catalog products", siblingsResult.reason);
  }
  if (recommendationsResult.status === "rejected") {
    console.error("Could not load product recommendations", recommendationsResult.reason);
  }
  const siblings = siblingsResult.status === "fulfilled" ? siblingsResult.value : [];
  const recommendations =
    recommendationsResult.status === "fulfilled" ? recommendationsResult.value : [];
  return {
    status: "ready" as const,
    product,
    siblings: siblings.filter((item) => item.id !== id).slice(0, 3),
    recommendations: recommendations.filter((item) => item.id !== id),
  };
};

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isSafeInteger(productId) || productId <= 0) notFound();

  const productData = await fetchProduct(productId);

  if (productData.status === "missing") {
    notFound();
  }
  if (productData.status === "unavailable") {
    return (
      <div role="alert" className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center text-amber-950 shadow-lg">
        <h1 className="text-2xl font-semibold">This product is temporarily unavailable</h1>
        <p className="mt-2 text-sm">Please try again or return to the catalog.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link href={`/products/${productId}`} className="inline-flex min-h-11 items-center rounded-full bg-slate-900 px-4 text-white">
            Try again
          </Link>
          <Link href="/#catalog" className="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-4 text-slate-900">
            Browse catalog
          </Link>
        </div>
      </div>
    );
  }

  const { product, siblings, recommendations } = productData;

  return (
    <div className="relative isolate space-y-12">
      <PlasmaBg className="opacity-20" />
      <div className="relative grid gap-8 rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl backdrop-blur lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative min-h-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <Image
            src={product.image_url || "/placeholder.png"}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          <div className="absolute left-4 top-4 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
            #{product.id}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-700">Product</p>
            <h1 className="text-3xl font-semibold text-slate-900">{product.name}</h1>
          </div>
          <p className="text-lg text-slate-700">{product.description}</p>
          <div className="flex items-center gap-3 text-slate-900">
            <span className="text-2xl font-semibold">${product.price.toFixed(2)}</span>
            <span className="text-sm text-slate-600">
              {product.stock_quantity} in stock · {product.is_active ? "active" : "inactive"}
            </span>
          </div>
          <AddToCartButton
            productId={productId}
            available={product.is_active && product.stock_quantity > 0}
          />
        </div>
      </div>

      {!!recommendations.length && <Recommendations products={recommendations} />}

      {!!siblings.length && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-slate-900">More from the catalog</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {siblings.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
