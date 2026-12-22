"use client";

import { useDeferredValue, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createProductAction, deleteProductAction, updateProductAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import ProductImage from "@/components/ui/product-image";
import { formatPrice } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { StockCount, VisibilityBadge } from "./badges";
import ProductFields from "./product-fields";
import { useAdminCommand, useAdminForm } from "./use-admin-action";

type Props = { products: Product[]; categories: Category[]; initialEditId?: number };

const columns = "md:grid md:grid-cols-[3rem_minmax(0,2.2fr)_minmax(0,1fr)_6rem_7rem_5rem_5rem] md:items-center md:gap-4";

export default function ProductManager({ products, categories, initialEditId }: Props) {
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(initialEditId ?? null);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const categoryName = new Map(categories.map((c) => [c.id, c.name]));
  const visible = deferredQuery
    ? products.filter((p) =>
        [p.name, p.description, categoryName.get(p.category_id ?? -1) ?? ""].some((v) =>
          v.toLowerCase().includes(deferredQuery)
        )
      )
    : products;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-sm">
          <span className="sr-only">Filter products</span>
          <Input
            type="search"
            placeholder="Filter by name, description, or category"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-11"
          />
        </label>
        <Button onClick={() => setCreating((open) => !open)} variant={creating ? "secondary" : "primary"} aria-expanded={creating}>
          {creating ? "Close form" : "New product"}
        </Button>
      </div>

      {creating && <CreateProduct categories={categories} onDone={() => setCreating(false)} />}

      <section aria-label="Products" className="overflow-hidden rounded-card border border-mist bg-paper">
        <div className={`hidden border-b border-mist bg-chalk px-5 py-3 text-sm font-semibold text-slate ${columns}`}>
          <span aria-hidden />
          <span>Product</span>
          <span>Category</span>
          <span className="text-right">Price</span>
          <span>Stock</span>
          <span>Status</span>
          <span aria-hidden />
        </div>
        {visible.length === 0 ? (
          <p className="px-5 py-10 text-center text-slate">
            {products.length === 0 ? "No products yet. Add the first one above." : `Nothing matches “${query.trim()}”.`}
          </p>
        ) : (
          <ul className="divide-y divide-mist">
            {visible.map((product) => (
              <ProductRow
                key={product.id}
                product={product}
                categories={categories}
                categoryName={categoryName.get(product.category_id ?? -1)}
                editing={editingId === product.id}
                onEdit={() => setEditingId((id) => (id === product.id ? null : product.id))}
                onClose={() => setEditingId(null)}
              />
            ))}
          </ul>
        )}
      </section>
      <p className="text-sm text-slate tabular">
        Showing {visible.length} of {products.length} products
      </p>
    </div>
  );
}

function CreateProduct({ categories, onDone }: { categories: Category[]; onDone: () => void }) {
  const { pending, onSubmit } = useAdminForm(createProductAction, onDone);
  return (
    <form onSubmit={onSubmit} className="rounded-panel border border-mist bg-paper p-5 sm:p-7">
      <h2 className="type-heading mb-5 text-xl">New product</h2>
      <ProductFields idPrefix="new-product" categories={categories} />
      <div className="mt-6 flex gap-3 border-t border-mist pt-5">
        <Button type="submit" disabled={pending}>
          {pending ? "Publishing…" : "Publish product"}
        </Button>
        <Button variant="ghost" onClick={onDone} disabled={pending}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

type RowProps = {
  product: Product;
  categories: Category[];
  categoryName?: string;
  editing: boolean;
  onEdit: () => void;
  onClose: () => void;
};

function ProductRow({ product, categories, categoryName, editing, onEdit, onClose }: RowProps) {
  const { pending: saving, onSubmit } = useAdminForm(updateProductAction, onClose);
  const [deleting, run] = useAdminCommand();
  const ref = useRef<HTMLLIElement>(null);

  // Opened from a link (?edit=<id>): bring the row into view.
  useEffect(() => {
    if (editing) ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [editing]);

  const remove = () =>
    run(() => deleteProductAction(product.id), `Delete “${product.name}”? This can't be undone.`);

  return (
    <li ref={ref} id={`product-${product.id}`} className={editing ? "bg-chalk/60" : undefined}>
      <div className={`grid grid-cols-[3rem_minmax(0,1fr)_auto] gap-x-4 gap-y-2 px-5 py-3 ${columns}`}>
        <div className="row-span-2 size-12 overflow-hidden rounded-xl bg-haze md:row-span-1">
          <ProductImage src={product.image_url} alt="" width={120} />
        </div>
        <div className="min-w-0">
          <Link href={`/products/${product.id}`} className="block truncate font-semibold hover:text-ultramarine">
            {product.name}
          </Link>
          <p className="type-compact text-sm text-slate tabular">
            #{product.id}
            <span className="md:hidden"> in {categoryName ?? "no category"}</span>
          </p>
        </div>
        <p className="hidden truncate text-sm text-slate md:block">{categoryName ?? "None"}</p>
        <div className="col-span-2 col-start-2 flex flex-wrap items-center gap-x-4 gap-y-2 md:contents">
          <p className="tabular font-semibold md:text-right">{formatPrice(product.price)}</p>
          <p className="text-sm">
            <StockCount value={product.stock_quantity} />
          </p>
          <div>
            <VisibilityBadge active={product.is_active} />
          </div>
        </div>
        <div className="col-start-3 row-start-1 flex justify-end md:col-auto md:row-auto">
          <Button size="sm" variant={editing ? "primary" : "secondary"} onClick={onEdit} aria-expanded={editing} aria-label={`${editing ? "Close" : "Edit"} ${product.name}`}>
            {editing ? "Close" : "Edit"}
          </Button>
        </div>
      </div>

      {editing && (
        <form onSubmit={onSubmit} className="border-t border-mist px-5 py-6">
          <input type="hidden" name="id" value={product.id} />
          <ProductFields idPrefix={`product-${product.id}`} categories={categories} product={product} />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={saving || deleting}>
              {saving ? "Saving…" : "Save"}
            </Button>
            <Button variant="ghost" onClick={onClose} disabled={saving || deleting}>
              Cancel
            </Button>
            <Button variant="danger" onClick={remove} disabled={saving || deleting} className="sm:ml-auto">
              {deleting ? "Deleting…" : "Delete product"}
            </Button>
          </div>
        </form>
      )}
    </li>
  );
}
