import "server-only";
import { createClient } from "@/lib/http-client";
import type { Category, CategoryInput, Product, ProductInput } from "@/lib/types";

export type ProductQuery = { search?: string; categoryId?: number; includeInactive?: boolean };

/** Pass the session token to see admin-only data (hidden products and categories). */
export const catalogService = (token?: string) => {
  const client = createClient(token);
  return {
    listProducts({ search, categoryId, includeInactive }: ProductQuery = {}) {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (categoryId) params.set("category_id", String(categoryId));
      if (includeInactive) params.set("include_inactive", "true");
      const query = params.toString();
      return client.get<Product[]>(`/products${query ? `?${query}` : ""}`);
    },
    getProduct: (id: number) => client.get<Product>(`/products/${id}`),
    async listCategories() {
      const data = await client.get<{ categories: Category[] }>("/categories");
      return data.categories ?? [];
    },
    createCategory: (input: CategoryInput) => client.post<Category>("/categories", input),
    updateCategory: (id: number, input: CategoryInput) =>
      client.put<Category>(`/categories/${id}`, input),
    deleteCategory: (id: number) => client.delete<{ message: string }>(`/categories/${id}`),
    createProduct: (input: ProductInput) => client.post<Product>("/products", input),
    updateProduct: (id: number, input: ProductInput) =>
      client.put<Product>(`/products/${id}`, input),
    deleteProduct: (id: number) => client.delete<{ message: string }>(`/products/${id}`),
    getRecommendations: (seedProductId: number, limit = 8) =>
      client.get<Product[]>(`/recommendations?seed_product_id=${seedProductId}&limit=${limit}`),
    getCartRecommendations: (limit = 8) =>
      client.get<Product[]>(`/recommendations/cart?limit=${limit}`),
  };
};
