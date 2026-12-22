"use server";

import { revalidatePath } from "next/cache";
import { errorMessage } from "@/lib/http-client";
import { getSessionToken } from "@/lib/session";
import type { ActionResult, PaymentMethod } from "@/lib/types";
import { orderService } from "@/services/order-service";
import { paymentService } from "@/services/payment-service";

export type CheckoutResult = {
  error?: string;
  orderId?: number;
  paymentId?: number;
  status?: string;
  paymentMethod?: PaymentMethod;
  clientSecret?: string;
};

const PAYMENT_METHODS: PaymentMethod[] = ["cash_on_delivery", "card"];

export async function checkoutAction(_: CheckoutResult, formData: FormData): Promise<CheckoutResult> {
  const token = await getSessionToken();
  if (!token) return { error: "Sign in to check out." };

  const shippingAddress = formData.get("shipping_address")?.toString().trim() ?? "";
  const paymentMethod = (formData.get("payment_method")?.toString() ?? "cash_on_delivery") as PaymentMethod;
  const existingOrderId = Number(formData.get("existing_order_id") ?? 0) || undefined;

  if (!PAYMENT_METHODS.includes(paymentMethod)) return { error: "Choose a payment method." };
  if (!existingOrderId && shippingAddress.length < 5) return { error: "Enter your full shipping address." };
  if (existingOrderId && paymentMethod !== "card") return { error: "Only card payments can be retried." };

  let orderId = existingOrderId;
  try {
    if (!orderId) {
      const order = await orderService(token).createFromCart({
        shipping_address: shippingAddress,
        payment_method: paymentMethod,
      });
      orderId = order.id;
    }
    const payment = await paymentService(token).createPayment(orderId, paymentMethod);
    revalidatePath("/", "layout");
    return {
      orderId,
      paymentId: payment.payment_id,
      status: payment.status,
      paymentMethod: payment.payment_method,
      clientSecret: payment.client_secret ?? undefined,
    };
  } catch (error) {
    revalidatePath("/", "layout");
    return { error: errorMessage(error, "Checkout didn't go through. Try again."), orderId, paymentMethod };
  }
}

export async function cancelOrderAction(orderId: number): Promise<ActionResult> {
  const token = await getSessionToken();
  if (!token) return { needsAuth: true, error: "Sign in to manage your orders." };
  try {
    await orderService(token).cancel(orderId);
  } catch (error) {
    return { error: errorMessage(error, "Couldn't cancel this order.") };
  }
  revalidatePath("/orders");
  return { ok: true, success: `Order #${orderId} cancelled` };
}
