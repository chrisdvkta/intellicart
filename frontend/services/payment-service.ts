import "server-only";
import { createClient } from "@/lib/http-client";
import type { Payment, PaymentMethod } from "@/lib/types";

export const paymentService = (token: string) => {
  const client = createClient(token);
  return {
    createPayment: (orderId: number, method: PaymentMethod) =>
      client.post<Payment>(`/payments/create?order_id=${orderId}`, { payment_method: method }),
  };
};
