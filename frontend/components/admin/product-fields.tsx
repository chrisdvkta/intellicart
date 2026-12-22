"use client";

import { useState } from "react";
import ProductImage from "@/components/ui/product-image";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import type { Category, Product } from "@/lib/types";

const isUrl = (value: string) => /^https?:\/\/\S+$/.test(value.trim());

/** Every editable product field. Shared by the create and edit forms. */
export default function ProductFields({
  idPrefix,
  categories,
  product,
}: {
  idPrefix: string;
  categories: Category[];
  product?: Product;
}) {
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? "");
  const id = (name: string) => `${idPrefix}-${name}`;

  return (
    <div className="grid gap-5 md:grid-cols-[1fr_11rem]">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Name" htmlFor={id("name")} className="col-span-2">
          <Input id={id("name")} name="name" required maxLength={120} defaultValue={product?.name} />
        </Field>
        <Field label="Description" htmlFor={id("description")} className="col-span-2">
          <Textarea id={id("description")} name="description" required rows={3} className="min-h-24" defaultValue={product?.description} />
        </Field>
        <Field label="Price (USD)" htmlFor={id("price")}>
          <Input id={id("price")} name="price" type="number" inputMode="decimal" min="0.01" step="0.01" required className="tabular" defaultValue={product?.price} />
        </Field>
        <Field label="Stock" htmlFor={id("stock")}>
          <Input id={id("stock")} name="stock_quantity" type="number" inputMode="numeric" min="0" step="1" required className="tabular" defaultValue={product?.stock_quantity ?? 0} />
        </Field>
        <Field label="Category" htmlFor={id("category")} className="col-span-2 sm:col-span-1">
          <Select id={id("category")} name="category_id" defaultValue={product?.category_id ?? ""}>
            <option value="">No category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
                {category.is_active ? "" : " (hidden)"}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Image URL" htmlFor={id("image")} className="col-span-2 sm:col-span-1">
          <Input
            id={id("image")}
            name="image_url"
            type="url"
            required
            placeholder="https://images.unsplash.com/…"
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
          />
        </Field>
        <div className="col-span-2">
          <Checkbox name="is_active" label="Live in the shop" defaultChecked={product?.is_active ?? true} />
        </div>
      </div>

      <div className="order-first md:order-none">
        <p className="mb-1.5 text-sm font-semibold">Preview</p>
        <div className="aspect-square w-32 overflow-hidden rounded-card border border-mist bg-haze md:w-full">
          {isUrl(imageUrl) ? (
            <ProductImage key={imageUrl} src={imageUrl.trim()} alt="" width={360} />
          ) : (
            <div className="flex h-full items-center justify-center p-4 text-center text-xs text-slate">
              Paste an image URL to preview it
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
