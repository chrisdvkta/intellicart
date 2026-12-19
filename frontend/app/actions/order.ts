'use server';

import { revalidatePath } from "next/cache";
import { cartService } from "@/services/cart-service";
import { orderService } from "@/services/order-service";
import { paymentService } from "@/services/payment-service";
import { getSessionToken } from "@/lib/session";
import type { PaymentMethod } from "@/lib/types";

type CheckoutResult = {
  error?: string;
  orderId?: number;
  paymentId?: number;
  status?: string;
  paymentMethod?: PaymentMethod;
  clientSecret?: string;
};

export async function checkoutAction(_: CheckoutResult, formData: FormData): Promise<CheckoutResult> {
  const token = await getSessionToken();
  if (!token) {
    return { error: "Please login to checkout." };
  }

  const shipping_address = formData.get("shipping_address")?.toString() ?? "";
  const payment_method = (formData.get("payment_method")?.toString() ??
    "cash_on_delivery") as PaymentMethod;
  const existingOrderId = Number(formData.get("existing_order_id") ?? 0);

  if (!["cash_on_delivery", "card", "bank_transfer"].includes(payment_method)) {
    return { error: "Unsupported payment method." };
  }
  if (!existingOrderId && !shipping_address) {
    return { error: "Shipping address is required" };
  }
  if (existingOrderId && payment_method !== "card") {
    return { error: "Only card payments can be retried." };
  }

  let orderId = existingOrderId || undefined;
  try {
    const cartApi = cartService(token);
    const orderApi = orderService(token);
    const paymentApi = paymentService(token);

    if (!orderId) {
      const cart = await cartApi.getCart();
      const order = await orderApi.createFromCart(cart.cart.id, {
        shipping_address,
        payment_method,
      });
      orderId = order.id;
    }
    const payment = await paymentApi.createPayment(orderId, payment_method);

    revalidatePath("/cart");
    revalidatePath("/orders");

    return {
      orderId,
      paymentId: payment.id,
      status: payment.status,
      paymentMethod: payment.payment_method,
      clientSecret: payment.client_secret,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Checkout failed";
    return { error: message, orderId, paymentMethod: payment_method };
  }
}
