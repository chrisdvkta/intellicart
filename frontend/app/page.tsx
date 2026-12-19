import Hero from "@/components/sections/hero";
import CategoryRow from "@/components/categories/category-row";
import ProductCard from "@/components/products/product-card";
import Perks from "@/components/sections/perks";
import Collections from "@/components/sections/collections";
import Recommendations from "@/components/products/recommendations";
import { catalogService } from "@/services/catalog-service";
import type { Product, Category } from "@/lib/types";
import PlasmaBg from "@/components/ui/plasma-bg";

const fetchCatalog = async (search?: string, categoryId?: number) => {
  const api = catalogService();
  try {
    const [categories, products] = await Promise.all([
      api.listCategories(),
      api.listProducts(search, categoryId),
    ]);
    const recs =
      products.length > 0
        ? await api.getRecommendations(products[0].id, 6).catch(() => [])
        : [];
    return { categories, products, recs };
  } catch (error) {
    return {
      categories: [] as Category[],
      products: [] as Product[],
      recs: [] as Product[],
    };
  }
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  const params = await searchParams;
  const categoryId = params.category ? Number(params.category) : undefined;
  const { categories, products, recs } = await fetchCatalog(params.search, categoryId);

  return (
    <div className="space-y-14">
      <Hero />
      <Perks />

      <section
        className="relative space-y-4 rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl"
        id="catalog"
      >
        <PlasmaBg className="opacity-90" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-700">
              curated catalog
            </p>
            <h2 className="text-3xl font-semibold text-slate-900">
              Fast-moving products
            </h2>
            <p className="text-slate-600">
              Live inventory refreshed in real time.
            </p>
          </div>
          <CategoryRow categories={categories} />
        </div>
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
          {products.length ? (
            products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <div className="col-span-full rounded-3xl border border-slate-200 bg-white p-6 text-center text-slate-600 shadow">
              No products yet. Check back soon for fresh drops.
            </div>
          )}
        </div>
      </section>

      {!!recs.length && <Recommendations products={recs} />}

      <Collections categories={categories} />
    </div>
  );
}
