import "server-only";
import { createClient } from "@/lib/http-client";
import type { CartItem, CartSummary } from "@/lib/types";

export const cartService = (token: string) => {
  const client = createClient(token);
  return {
    getCart: () => client.get<CartSummary>("/cart"),
    addItem: (productId: number, quantity: number) =>
      client.post<CartItem>("/cart/items", { product_id: productId, quantity }),
    updateQuantity: (itemId: number, quantity: number) =>
      client.put<CartItem | { message: string }>(`/cart/items/${itemId}?quantity=${quantity}`),
    removeItem: (itemId: number) => client.delete<{ message: string }>(`/cart/items/${itemId}`),
  };
};
