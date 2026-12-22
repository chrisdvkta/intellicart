import type { Metadata } from "next";
import CategoryManager from "@/components/admin/category-manager";
import { Notice } from "@/components/ui/notice";
import { PageIntro } from "@/components/ui/page-intro";
import type { Category, Product } from "@/lib/types";
import { catalogService } from "@/services/catalog-service";
import { getAdminToken, loadAll } from "../_lib/admin-data";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const token = await getAdminToken();
  if (!token) return null;

  const catalog = catalogService(token);
  const { data, error } = await loadAll<[Category[], Product[]]>(
    [catalog.listCategories(), catalog.listProducts({ includeInactive: true })],
    "Couldn't load the categories."
  );

  const productCounts: Record<number, number> = {};
  for (const product of data?.[1] ?? []) {
    if (product.category_id) productCounts[product.category_id] = (productCounts[product.category_id] ?? 0) + 1;
  }

  return (
    <div className="space-y-8">
      <PageIntro title="Categories">
        Group products into the collections shoppers browse. A category with products in it can be hidden but not deleted.
      </PageIntro>
      {error || !data ? (
        <Notice tone="error" title="The categories didn't load">
          {error} Refresh the page to try again.
        </Notice>
      ) : (
        <CategoryManager categories={data[0]} productCounts={productCounts} />
      )}
    </div>
  );
}
