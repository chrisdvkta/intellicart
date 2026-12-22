import CatalogSection from "@/components/home/catalog-section";
import CategoryShowcase from "@/components/home/category-showcase";
import Hero from "@/components/home/hero";
import HowPicksWork from "@/components/home/how-picks-work";
import type { Category, Product } from "@/lib/types";
import { catalogService } from "@/services/catalog-service";

type SearchParams = Promise<{ search?: string | string[]; category?: string | string[] }>;

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value);

const parseCategory = (value?: string) => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : undefined;
};

const settled = <T,>(result: PromiseSettledResult<T>, label: string): T | null => {
  if (result.status === "fulfilled") return result.value;
  console.error(`Could not load ${label}`, result.reason);
  return null;
};

/**
 * Pick a seed for the recommendations demo: the first of a few candidates whose
 * best match sits on the same shelf, so the example shows the recommender at its clearest.
 */
const findPicksExample = async (products: Product[]) => {
  const api = catalogService();
  const candidates = products.slice(0, 4);
  const results = await Promise.allSettled(candidates.map((p) => api.getRecommendations(p.id, 3)));
  const examples = candidates
    .map((seed, i) => {
      const result = results[i];
      return { seed, matches: result.status === "fulfilled" ? result.value.filter((m) => m.id !== seed.id) : [] };
    })
    .filter((example) => example.matches.length > 0);
  return (
    examples.find(({ seed, matches }) => seed.category_id && matches[0].category_id === seed.category_id) ??
    examples[0] ??
    null
  );
};

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const search = first(params.search)?.trim() || undefined;
  const categoryId = parseCategory(first(params.category));
  const filtering = Boolean(search || categoryId);

  const api = catalogService();
  const [categoriesResult, allProductsResult, filteredResult] = await Promise.allSettled([
    api.listCategories(),
    api.listProducts(),
    filtering ? api.listProducts({ search, categoryId }) : Promise.resolve(null),
  ]);

  const categories: Category[] = settled(categoriesResult, "catalog categories") ?? [];
  const allProducts = settled(allProductsResult, "catalog products");
  const filtered = filtering ? settled(filteredResult, "filtered products") : allProducts;

  const counts = (allProducts ?? []).reduce<Record<number, number>>((acc, product) => {
    if (product.category_id) acc[product.category_id] = (acc[product.category_id] ?? 0) + 1;
    return acc;
  }, {});

  const picks = !filtering && allProducts?.length ? await findPicksExample(allProducts) : null;

  return (
    <>
      <Hero products={allProducts ?? []} categoryCount={categories.length} />

      {!filtering && <CategoryShowcase categories={categories} counts={counts} />}

      <CatalogSection
        products={filtered ?? []}
        categories={categories}
        activeCategoryId={categoryId}
        search={search}
        productsFailed={filtered === null}
        categoriesFailed={categoriesResult.status === "rejected"}
      />

      {picks && <HowPicksWork seed={picks.seed} matches={picks.matches} />}
    </>
  );
}
