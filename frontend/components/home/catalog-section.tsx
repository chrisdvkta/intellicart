import Link from "next/link";
import ProductCard from "@/components/products/product-card";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import type { Category, Product } from "@/lib/types";

type Props = {
  products: Product[];
  categories: Category[];
  activeCategoryId?: number;
  search?: string;
  productsFailed: boolean;
  categoriesFailed: boolean;
};

const catalogHref = (categoryId?: number, search?: string) => {
  const params = new URLSearchParams();
  if (categoryId) params.set("category", String(categoryId));
  if (search) params.set("search", search);
  const query = params.toString();
  return `/${query ? `?${query}` : ""}#catalog`;
};

const pill =
  "inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors duration-200";

export default function CatalogSection({
  products,
  categories,
  activeCategoryId,
  search,
  productsFailed,
  categoriesFailed,
}: Props) {
  const activeCategory = categories.find((category) => category.id === activeCategoryId);
  const filtering = Boolean(activeCategoryId || search);

  const title = search
    ? `Results for “${search}”`
    : activeCategory
      ? activeCategory.name
      : "The catalog";
  const intro = search
    ? activeCategory
      ? `Searching in ${activeCategory.name}.`
      : "Searching every category."
    : activeCategory?.description || "Every piece in the shop. Filter by shelf or search by name.";

  return (
    <section
      id="catalog"
      aria-labelledby="catalog-title"
      className="mx-auto max-w-7xl scroll-mt-4 px-5 pt-20 sm:px-8 sm:pt-28"
    >
      <div className="flex flex-col gap-8 border-b border-mist pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h2 id="catalog-title" className="type-display break-words text-[clamp(2rem,5vw,3.5rem)]">
            {title}
          </h2>
          <p className="mt-3 text-slate">{intro}</p>
        </div>

        <form action="/" method="get" role="search" className="flex w-full gap-2 lg:max-w-sm">
          {activeCategoryId && <input type="hidden" name="category" value={activeCategoryId} />}
          <label htmlFor="catalog-search" className="sr-only">
            Search products
          </label>
          <div className="relative min-w-0 flex-1">
            <svg
              aria-hidden
              viewBox="0 0 20 20"
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate"
              fill="none"
            >
              <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
              <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              id="catalog-search"
              type="search"
              name="search"
              defaultValue={search}
              placeholder="Lamp, bottle, oak…"
              className="h-12 w-full rounded-full border border-mist bg-paper pl-11 pr-4 text-graphite outline-none transition-colors placeholder:text-slate/70 hover:border-slate/50 focus:border-ultramarine focus:ring-4 focus:ring-ultramarine/12"
            />
          </div>
          <button type="submit" className={buttonClasses("secondary", "md", "h-12")}>
            Search
          </button>
        </form>
      </div>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {categories.length > 0 && (
          <nav aria-label="Filter by category" className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <ul className="flex gap-2">
              <li>
                <Link
                  href={catalogHref(undefined, search)}
                  aria-current={!activeCategoryId ? "page" : undefined}
                  className={`${pill} ${!activeCategoryId ? "bg-graphite text-white" : "border border-mist bg-paper hover:border-graphite"}`}
                >
                  All
                </Link>
              </li>
              {categories.map((category) => {
                const active = category.id === activeCategoryId;
                return (
                  <li key={category.id}>
                    <Link
                      href={catalogHref(category.id, search)}
                      aria-current={active ? "page" : undefined}
                      className={`${pill} ${active ? "bg-graphite text-white" : "border border-mist bg-paper hover:border-graphite"}`}
                    >
                      {category.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
        {!productsFailed && (
          <p className="type-compact shrink-0 text-sm text-slate" aria-live="polite">
            <span className="tabular font-semibold text-graphite">{products.length}</span>{" "}
            {products.length === 1 ? "piece" : "pieces"}
            {filtering && (
              <>
                {" "}
                <Link href="/#catalog" className="ml-2 font-semibold text-ultramarine underline-offset-4 hover:underline">
                  Clear filters
                </Link>
              </>
            )}
          </p>
        )}
      </div>

      {categoriesFailed && !productsFailed && (
        <div className="mt-6">
          <Notice tone="warning" title="Categories didn't load">
            You can still browse and search everything below.
          </Notice>
        </div>
      )}

      <div className="mt-8">
        {productsFailed ? (
          <Notice
            tone="error"
            title="The catalog didn't load"
            action={
              <Link href={catalogHref(activeCategoryId, search)} className={buttonClasses("secondary", "sm")}>
                Try again
              </Link>
            }
          >
            The store service didn&apos;t answer. Try again in a moment.
          </Notice>
        ) : products.length === 0 ? (
          <EmptyState
            title={filtering ? "Nothing matches that" : "The shelves are empty"}
            action={
              filtering ? (
                <Link href="/#catalog" className={buttonClasses("primary")}>
                  Show everything
                </Link>
              ) : undefined
            }
          >
            {filtering
              ? "Try a broader word, or look in another category."
              : "New pieces are on the way. Check back soon."}
          </EmptyState>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
