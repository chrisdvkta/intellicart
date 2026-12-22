"use server";

import { revalidatePath } from "next/cache";
import { errorMessage } from "@/lib/http-client";
import { getSessionToken } from "@/lib/session";
import type { ActionResult } from "@/lib/types";
import { cartService } from "@/services/cart-service";

const withCart = async (
  run: (cart: ReturnType<typeof cartService>) => Promise<unknown>,
  success: string,
  fallback: string
): Promise<ActionResult> => {
  const token = await getSessionToken();
  if (!token) return { needsAuth: true, error: "Sign in to use your cart." };
  try {
    await run(cartService(token));
  } catch (error) {
    return { error: errorMessage(error, fallback) };
  }
  revalidatePath("/", "layout");
  return { ok: true, success };
};

export async function addToCartAction(productId: number, quantity = 1) {
  return withCart((cart) => cart.addItem(productId, quantity), "Added to cart", "Couldn't add this item.");
}

export async function updateCartItemAction(itemId: number, quantity: number) {
  return withCart((cart) => cart.updateQuantity(itemId, quantity), "Cart updated", "Couldn't update your cart.");
}

export async function removeCartItemAction(itemId: number) {
  return withCart((cart) => cart.removeItem(itemId), "Removed from cart", "Couldn't remove this item.");
}
