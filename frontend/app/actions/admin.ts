"use server";

import { revalidatePath } from "next/cache";
import { errorMessage } from "@/lib/http-client";
import { getSessionToken, getSessionUser } from "@/lib/session";
import type { ActionResult, CategoryInput, OrderStatus, ProductInput } from "@/lib/types";
import { ORDER_FLOW } from "@/lib/types";
import { catalogService } from "@/services/catalog-service";
import { orderService } from "@/services/order-service";

const text = (formData: FormData, name: string) => formData.get(name)?.toString().trim() ?? "";

const asAdmin = async (
  run: (token: string) => Promise<unknown>,
  success: string,
  fallback: string,
  paths: string[]
): Promise<ActionResult> => {
  const [token, user] = await Promise.all([getSessionToken(), getSessionUser()]);
  if (!token || !user?.admin) return { error: "You need an admin account for this." };
  try {
    await run(token);
  } catch (error) {
    return { error: errorMessage(error, fallback) };
  }
  for (const path of paths) revalidatePath(path);
  revalidatePath("/admin");
  revalidatePath("/");
  return { ok: true, success };
};

const readCategory = (formData: FormData): CategoryInput | string => {
  const input = {
    name: text(formData, "name"),
    description: text(formData, "description"),
    image_url: text(formData, "image_url") || null,
    is_active: formData.get("is_active") === "on",
  };
  return input.name && input.description ? input : "Give the category a name and a description.";
};

const readProduct = (formData: FormData): ProductInput | string => {
  const categoryId = Number(formData.get("category_id"));
  const input: ProductInput = {
    name: text(formData, "name"),
    description: text(formData, "description"),
    price: Number(formData.get("price")),
    stock_quantity: Number(formData.get("stock_quantity")),
    category_id: categoryId > 0 ? categoryId : null,
    image_url: text(formData, "image_url"),
    is_active: formData.get("is_active") === "on",
  };
  if (!input.name || !input.description || !input.image_url) {
    return "Fill in the name, description, and image URL.";
  }
  if (!(input.price > 0)) return "Set a price above zero.";
  if (!Number.isInteger(input.stock_quantity) || input.stock_quantity < 0) {
    return "Stock must be a whole number, zero or more.";
  }
  return input;
};

export async function createCategoryAction(_: ActionResult, formData: FormData) {
  const input = readCategory(formData);
  if (typeof input === "string") return { error: input };
  return asAdmin((t) => catalogService(t).createCategory(input), "Category created", "Couldn't create the category.", ["/admin/categories"]);
}

export async function updateCategoryAction(_: ActionResult, formData: FormData) {
  const id = Number(formData.get("id"));
  const input = readCategory(formData);
  if (!id) return { error: "Missing category." };
  if (typeof input === "string") return { error: input };
  return asAdmin((t) => catalogService(t).updateCategory(id, input), "Category saved", "Couldn't save the category.", ["/admin/categories"]);
}

export async function deleteCategoryAction(id: number) {
  return asAdmin((t) => catalogService(t).deleteCategory(id), "Category deleted", "Couldn't delete the category.", ["/admin/categories"]);
}

export async function createProductAction(_: ActionResult, formData: FormData) {
  const input = readProduct(formData);
  if (typeof input === "string") return { error: input };
  return asAdmin((t) => catalogService(t).createProduct(input), "Product published", "Couldn't publish the product.", ["/admin/products"]);
}

export async function updateProductAction(_: ActionResult, formData: FormData) {
  const id = Number(formData.get("id"));
  const input = readProduct(formData);
  if (!id) return { error: "Missing product." };
  if (typeof input === "string") return { error: input };
  return asAdmin((t) => catalogService(t).updateProduct(id, input), "Product saved", "Couldn't save the product.", ["/admin/products", `/products/${id}`]);
}

export async function deleteProductAction(id: number) {
  return asAdmin((t) => catalogService(t).deleteProduct(id), "Product deleted", "Couldn't delete the product.", ["/admin/products"]);
}

const STATUSES: OrderStatus[] = [...ORDER_FLOW, "cancelled"];

export async function updateOrderStatusAction(orderId: number, status: OrderStatus) {
  if (!orderId || !STATUSES.includes(status)) return { error: "Choose a valid status." };
  return asAdmin((t) => orderService(t).updateStatus(orderId, status), `Order #${orderId} marked ${status}`, "Couldn't update the order.", ["/admin/orders"]);
}
