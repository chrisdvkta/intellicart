import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import AddToCartButton from "@/components/products/add-to-cart-button";
import ProductPhoto from "@/components/products/product-photo";
import Recommendations from "@/components/products/recommendations";
import { buttonClasses } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { formatPrice } from "@/lib/format";
import { HttpError } from "@/lib/http-client";
import type { Category, Product } from "@/lib/types";
import { catalogService } from "@/services/catalog-service";

type Params = Promise<{ id: string }>;

const parseId = (id: string) => {
  const value = Number(id);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
};

const sizedImage = (src: string, width: number) => {
  if (!src || !src.startsWith("https://images.unsplash.com/")) return src || "/placeholder.svg";
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  return url.toString();
};

type ProductLoad = { status: "ready"; product: Product } | { status: "missing" } | { status: "failed" };

// Shared by generateMetadata and the page, so the product is fetched once per request.
const loadProduct = cache(async (id: number): Promise<ProductLoad> => {
  try {
    return { status: "ready", product: await catalogService().getProduct(id) };
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) return { status: "missing" };
    console.error("Could not load product", error);
    return { status: "failed" };
  }
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const id = parseId((await params).id);
  if (!id) return { title: "Product not found" };
  const result = await loadProduct(id);
  if (result.status !== "ready") return { title: result.status === "missing" ? "Product not found" : "Product" };
  return { title: result.product.name, description: result.product.description.slice(0, 160) };
}

function StockStatus({ product }: { product: Product }) {
  const soldOut = !product.is_active || product.stock_quantity <= 0;
  const low = !soldOut && product.stock_quantity <= 5;
  const [tone, label] = soldOut
    ? ["bg-slate", "Sold out"]
    : low
      ? ["bg-warning", `Only ${product.stock_quantity} left`]
      : ["bg-success", "In stock, ready to ship"];
  return (
    <p className="type-compact flex items-center gap-2 text-sm font-semibold">
      <span aria-hidden className={`size-2 rounded-full ${tone}`} />
      {label}
    </p>
  );
}

const facts = [
  { label: "Pay by card or cash on delivery", icon: "M3 7h18v10H3zM3 11h18" },
  { label: "Track it from your orders page", icon: "M4 12h10M10 6l6 6-6 6M19 5v14" },
];

export default async function ProductDetailPage({ params }: { params: Params }) {
  const productId = parseId((await params).id);
  if (!productId) notFound();

  const result = await loadProduct(productId);
  if (result.status === "missing") notFound();

  if (result.status === "failed") {
    return (
      <div className="mx-auto max-w-3xl px-5 pt-14 sm:px-8">
        <Notice
          tone="error"
          title="This product didn't load"
          action={
            <div className="flex gap-2">
              <Link href={`/products/${productId}`} className={buttonClasses("secondary", "sm")}>
                Try again
              </Link>
              <Link href="/#catalog" className={buttonClasses("ghost", "sm")}>
                Back to the catalog
              </Link>
            </div>
          }
        >
          The store service didn&apos;t answer. Try again in a moment.
        </Notice>
      </div>
    );
  }

  const { product } = result;
  const api = catalogService();
  const [categoriesResult, recommendationsResult] = await Promise.allSettled([
    api.listCategories(),
    api.getRecommendations(productId, 4),
  ]);
  if (recommendationsResult.status === "rejected") {
    console.error("Could not load recommendations", recommendationsResult.reason);
  }
  const category: Category | undefined =
    categoriesResult.status === "fulfilled"
      ? categoriesResult.value.find((item) => item.id === product.category_id)
      : undefined;
  const recommendations =
    recommendationsResult.status === "fulfilled"
      ? recommendationsResult.value.filter((item) => item.id !== productId)
      : [];
  const available = product.is_active && product.stock_quantity > 0;

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 sm:px-8 sm:pt-10">
      <nav aria-label="Breadcrumb" className="text-sm text-slate">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/#catalog" className="hover:text-graphite">
              Catalog
            </Link>
          </li>
          {category && (
            <>
              <li aria-hidden>/</li>
              <li>
                <Link href={`/?category=${category.id}#catalog`} className="hover:text-graphite">
                  {category.name}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden>/</li>
          <li aria-current="page" className="truncate font-medium text-graphite">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="rounded-panel bg-haze p-5 sm:p-10 lg:p-12">
          <div className="mx-auto aspect-[4/5] w-full max-w-[34rem]">
            <ProductPhoto src={sizedImage(product.image_url, 1100)} alt={product.name} />
          </div>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start lg:pt-6">
          {category && (
            <Link
              href={`/?category=${category.id}#catalog`}
              className="inline-flex h-8 items-center rounded-full border border-mist bg-paper px-3 text-sm font-semibold transition-colors hover:border-graphite"
            >
              {category.name}
            </Link>
          )}
          <h1 className="type-display mt-5 break-words text-[clamp(2.4rem,5.5vw,4.5rem)]">{product.name}</h1>
          <p className="tabular mt-6 text-3xl font-semibold text-graphite">{formatPrice(product.price)}</p>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate">{product.description}</p>

          <div className="mt-8 space-y-4 border-t border-mist pt-8">
            <StockStatus product={product} />
            <div className="max-w-md">
              <AddToCartButton productId={product.id} available={available} size="lg" />
            </div>
          </div>

          <ul className="mt-8 space-y-3 text-sm text-slate">
            {facts.map((fact) => (
              <li key={fact.label} className="flex items-center gap-3">
                <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0 text-ultramarine" fill="none">
                  <path d={fact.icon} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {fact.label}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-16 sm:mt-24">
        <Recommendations
          products={recommendations}
          title="Similar pieces"
          description="Matched on materials, use and style from product descriptions."
        />
      </div>
    </div>
  );
}
