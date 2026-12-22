import type { Metadata } from "next";
import ProductManager from "@/components/admin/product-manager";
import { Notice } from "@/components/ui/notice";
import { PageIntro } from "@/components/ui/page-intro";
import type { Category, Product } from "@/lib/types";
import { catalogService } from "@/services/catalog-service";
import { getAdminToken, loadAll } from "../_lib/admin-data";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const token = await getAdminToken();
  if (!token) return null;

  const { edit } = await searchParams;
  const catalog = catalogService(token);
  const { data, error } = await loadAll<[Product[], Category[]]>(
    [catalog.listProducts({ includeInactive: true }), catalog.listCategories()],
    "Couldn't load the catalog."
  );

  const hidden = data ? data[0].filter((p) => !p.is_active).length : 0;

  return (
    <div className="space-y-8">
      <PageIntro title="Products">
        {data
          ? `${data[0].length} products, ${hidden} hidden from the shop.`
          : "Publish, edit, and retire products."}
      </PageIntro>
      {error || !data ? (
        <Notice tone="error" title="The catalog didn't load">
          {error} Refresh the page to try again.
        </Notice>
      ) : (
        <ProductManager products={data[0]} categories={data[1]} initialEditId={Number(edit) || undefined} />
      )}
    </div>
  );
}
