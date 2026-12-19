import Hero from "@/components/sections/hero";
import CategoryRow from "@/components/categories/category-row";
import ProductCard from "@/components/products/product-card";
import Perks from "@/components/sections/perks";
import Collections from "@/components/sections/collections";
import Recommendations from "@/components/products/recommendations";
import { catalogService } from "@/services/catalog-service";

const fetchCatalog = async (search?: string, categoryId?: number) => {
  const api = catalogService();
  const [categoriesResult, productsResult] = await Promise.allSettled([
    api.listCategories(),
    api.listProducts(search, categoryId),
  ]);
  if (categoriesResult.status === "rejected") {
    console.error("Could not load catalog categories", categoriesResult.reason);
  }
  if (productsResult.status === "rejected") {
    console.error("Could not load catalog products", productsResult.reason);
  }

  const categories =
    categoriesResult.status === "fulfilled" ? categoriesResult.value : [];
  const products =
    productsResult.status === "fulfilled" ? productsResult.value : [];
  const recs =
    products.length > 0
      ? await api.getRecommendations(products[0].id, 6).catch(() => [])
      : [];
  return {
    categories,
    products,
    recs,
    categoriesUnavailable: categoriesResult.status === "rejected",
    productsUnavailable: productsResult.status === "rejected",
  };
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  const params = await searchParams;
  const categoryId = params.category ? Number(params.category) : undefined;
  const {
    categories,
    products,
    recs,
    categoriesUnavailable,
    productsUnavailable,
  } = await fetchCatalog(params.search, categoryId);

  return (
    <div className="space-y-14">
      <Hero />
      <Perks />

      <section
        className="relative isolate space-y-4 rounded-[28px] border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
        id="catalog"
      >
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-700">
              curated catalog
            </p>
            <h2 className="text-3xl font-semibold text-slate-900">
              Browse products
            </h2>
            <p className="text-slate-600">Browse product details, pricing, and availability.</p>
          </div>
          <CategoryRow categories={categories} />
        </div>
        {categoriesUnavailable && (
          <p role="status" className="relative text-sm text-amber-800">
            Categories are temporarily unavailable.
          </p>
        )}
        <form action="/" className="relative flex flex-col gap-2 sm:flex-row">
          <label htmlFor="catalog-search" className="sr-only">Search products</label>
          <input
            id="catalog-search"
            name="search"
            defaultValue={params.search}
            placeholder="Search products"
            className="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 outline-none focus:border-emerald-400"
          />
          <button className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white">
            Search
          </button>
        </form>
        <div className="relative grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {productsUnavailable ? (
            <div
              role="alert"
              className="col-span-full rounded-3xl border border-amber-200 bg-amber-50 p-6 text-center text-amber-950"
            >
              <h3 className="font-semibold">We couldn’t load the catalog</h3>
              <p className="mt-1 text-sm">
                The store is temporarily unavailable. Please try again in a moment.
              </p>
              <a
                href="/"
                className="mt-4 inline-flex min-h-11 items-center rounded-full bg-slate-900 px-4 font-semibold text-white"
              >
                Try again
              </a>
            </div>
          ) : products.length ? (
            products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <div className="col-span-full rounded-3xl border border-slate-200 bg-white p-6 text-center text-slate-600 shadow">
              {params.search || categoryId
                ? "No products match your filters. Try a different search or category."
                : "No products are available yet. Check back soon."}
            </div>
          )}
        </div>
      </section>

      {!!recs.length && <Recommendations products={recs} />}

      <Collections categories={categories} />
    </div>
  );
}
