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
        className="scroll-mt-32 space-y-6 rounded-2xl border border-[#e0e7e2] bg-white p-5 sm:p-7"
        id="catalog"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#17231e] sm:text-3xl">
              Find something you’ll love
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Search the catalog or explore by category.
            </p>
          </div>
          <div className="flex flex-col gap-4 lg:items-end">
            <CategoryRow categories={categories} />
            <form action="/" className="flex w-full gap-2 sm:max-w-md">
              <label htmlFor="catalog-search" className="sr-only">Search products</label>
              <input
                id="catalog-search"
                name="search"
                defaultValue={params.search}
                placeholder="Search products"
                className="min-h-11 min-w-0 flex-1 rounded-lg border border-[#d6dfd9] bg-white px-4 text-sm text-slate-900 placeholder:text-slate-500 outline-none transition focus:border-[#205a43] focus:ring-2 focus:ring-[#205a43]/15"
              />
              <button className="min-h-11 rounded-lg bg-[#205a43] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#174533]">
                Search
              </button>
            </form>
          </div>
        </div>
        {categoriesUnavailable && (
          <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Categories are temporarily unavailable.
          </p>
        )}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {productsUnavailable ? (
            <div
              role="alert"
              className="col-span-full rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-amber-950"
            >
              <h3 className="font-semibold">We couldn’t load the catalog</h3>
              <p className="mt-1 text-sm">
                The store is temporarily unavailable. Please try again in a moment.
              </p>
              <a
                href="/"
                className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#205a43] px-4 font-semibold text-white"
              >
                Try again
              </a>
            </div>
          ) : products.length ? (
            products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <div className="col-span-full rounded-xl border border-[#e0e7e2] bg-[#f8faf8] p-8 text-center text-slate-600">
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
