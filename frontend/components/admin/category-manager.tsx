"use client";

import { useState } from "react";
import { createCategoryAction, deleteCategoryAction, updateCategoryAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/field";
import ProductImage from "@/components/ui/product-image";
import type { Category } from "@/lib/types";
import { VisibilityBadge } from "./badges";
import { useAdminCommand, useAdminForm } from "./use-admin-action";

type Props = { categories: Category[]; productCounts: Record<number, number> };

export default function CategoryManager({ categories, productCounts }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section aria-label="Categories" className="overflow-hidden rounded-card border border-mist bg-paper">
        {categories.length === 0 ? (
          <p className="px-5 py-10 text-center text-slate">No categories yet. Create the first one with the form.</p>
        ) : (
          <ul className="divide-y divide-mist">
            {categories.map((category) => (
              <CategoryRow
                key={category.id}
                category={category}
                productCount={productCounts[category.id] ?? 0}
                editing={editingId === category.id}
                onEdit={() => setEditingId((id) => (id === category.id ? null : category.id))}
                onClose={() => setEditingId(null)}
              />
            ))}
          </ul>
        )}
      </section>

      <CreateCategory />
    </div>
  );
}

function CategoryFields({ idPrefix, category }: { idPrefix: string; category?: Category }) {
  const id = (name: string) => `${idPrefix}-${name}`;
  return (
    <div className="space-y-4">
      <Field label="Name" htmlFor={id("name")}>
        <Input id={id("name")} name="name" required maxLength={80} defaultValue={category?.name} />
      </Field>
      <Field label="Description" htmlFor={id("description")}>
        <Textarea id={id("description")} name="description" required rows={2} className="min-h-20" defaultValue={category?.description} />
      </Field>
      <Field label="Image URL" htmlFor={id("image")} hint="Optional. Shown on the category page.">
        <Input id={id("image")} name="image_url" type="url" placeholder="https://images.unsplash.com/…" defaultValue={category?.image_url ?? ""} />
      </Field>
      <Checkbox name="is_active" label="Live in the shop" defaultChecked={category?.is_active ?? true} />
    </div>
  );
}

function CreateCategory() {
  const [formKey, setFormKey] = useState(0);
  // Remount the form after a create so the fields start empty again.
  const { pending, onSubmit } = useAdminForm(createCategoryAction, () => setFormKey((k) => k + 1));
  return (
    <form key={formKey} onSubmit={onSubmit} className="rounded-panel border border-mist bg-paper p-6 lg:sticky lg:top-24">
      <h2 className="type-heading mb-5 text-xl">New category</h2>
      <CategoryFields idPrefix="new-category" />
      <Button type="submit" disabled={pending} className="mt-6 w-full">
        {pending ? "Creating…" : "Create category"}
      </Button>
    </form>
  );
}

type RowProps = { category: Category; productCount: number; editing: boolean; onEdit: () => void; onClose: () => void };

function CategoryRow({ category, productCount, editing, onEdit, onClose }: RowProps) {
  const { pending: saving, onSubmit } = useAdminForm(updateCategoryAction, onClose);
  const [deleting, run] = useAdminCommand();

  const remove = () =>
    run(() => deleteCategoryAction(category.id), `Delete the “${category.name}” category? This can't be undone.`);

  return (
    <li className={editing ? "bg-chalk/60" : undefined}>
      <div className="flex items-start gap-4 px-5 py-4 sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-haze">
            {category.image_url ? <ProductImage src={category.image_url} alt="" width={120} /> : null}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-semibold">{category.name}</p>
              <VisibilityBadge active={category.is_active} />
            </div>
            <p className="truncate text-sm text-slate">{category.description}</p>
            <p className="type-compact tabular mt-0.5 text-sm text-slate">
              {productCount === 1 ? "1 product" : `${productCount} products`}
            </p>
          </div>
        </div>
        <div className="flex shrink-0">
          <Button size="sm" variant={editing ? "primary" : "secondary"} onClick={onEdit} aria-expanded={editing} aria-label={`${editing ? "Close" : "Edit"} ${category.name}`}>
            {editing ? "Close" : "Edit"}
          </Button>
        </div>
      </div>

      {editing && (
        <form onSubmit={onSubmit} className="border-t border-mist px-5 py-6">
          <input type="hidden" name="id" value={category.id} />
          <CategoryFields idPrefix={`category-${category.id}`} category={category} />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={saving || deleting}>
              {saving ? "Saving…" : "Save"}
            </Button>
            <Button variant="ghost" onClick={onClose} disabled={saving || deleting}>
              Cancel
            </Button>
            <Button variant="danger" onClick={remove} disabled={saving || deleting} className="sm:ml-auto">
              {deleting ? "Deleting…" : "Delete category"}
            </Button>
          </div>
        </form>
      )}
    </li>
  );
}
