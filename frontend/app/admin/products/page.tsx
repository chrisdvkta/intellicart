import Link from "next/link";
import ProductForm from "@/components/admin/product-form";
import ProductEditCard from "@/components/admin/product-edit-card";
import { catalogService } from "@/services/catalog-service";
import { getSessionUser } from "@/lib/session";
import type { Category, Product } from "@/lib/types";

export default async function AdminProductsPage() {
  const user = await getSessionUser();
  if (!user?.admin) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-700 shadow-lg">
        <h1 className="text-3xl font-semibold text-slate-900">Admin only</h1>
        <p className="mt-2">Sign in with an admin account to manage products.</p>
        <Link href="/auth/login?redirectTo=%2Fadmin%2Fproducts" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-slate-900 px-4 text-white">
          Sign in
        </Link>
      </div>
    );
  }

  const catalog = catalogService();
  const [categoriesResult, productsResult] = await Promise.allSettled([
    catalog.listCategories(),
    catalog.listProducts(),
  ]);
  const categories: Category[] =
    categoriesResult.status === "fulfilled" ? categoriesResult.value : [];
  const products: Product[] =
    productsResult.status === "fulfilled" ? productsResult.value : [];
  if (categoriesResult.status === "rejected") {
    console.error("Could not load product categories", categoriesResult.reason);
  }
  if (productsResult.status === "rejected") {
    console.error("Could not load admin products", productsResult.reason);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-emerald-700">Admin · Products</p>
        <h1 className="text-3xl font-semibold text-slate-900">Publish & control inventory</h1>
        <p className="text-slate-600">Create products and control availability.</p>
      </div>

      <ProductForm categories={categories} />

      <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-lg">
        <div className="flex items-center justify-between text-slate-900">
          <h3 className="text-lg font-semibold">Catalog</h3>
          <span className="text-sm text-slate-500">
            {productsResult.status === "rejected" ? "Unavailable" : `${products.length} total`}
          </span>
        </div>
        {categoriesResult.status === "rejected" && (
          <p role="status" className="text-sm text-amber-800">
            Product categories could not be loaded.
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {products.map((product) => (
            <ProductEditCard key={product.id} product={product} categories={categories} />
          ))}
          {productsResult.status === "rejected" ? (
            <div role="alert" className="col-span-full rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center text-amber-950">
              Products could not be loaded. Please refresh and try again.
            </div>
          ) : !products.length ? (
            <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-4 text-center text-slate-600 shadow">
              No products yet.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
