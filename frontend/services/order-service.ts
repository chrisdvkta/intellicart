import "server-only";
import { createClient } from "@/lib/http-client";
import type { Order, OrderStatus, PaymentMethod } from "@/lib/types";

export const orderService = (token: string) => {
  const client = createClient(token);
  return {
    getOrders: () => client.get<Order[]>("/orders"),
    getAllOrders: () => client.get<Order[]>("/orders/all"),
    getOrder: (orderId: number) => client.get<Order>(`/orders/${orderId}`),
    createFromCart: (input: { shipping_address: string; payment_method: PaymentMethod }) =>
      client.post<Order>("/orders/from-cart", input),
    cancel: (orderId: number) => client.post<Order>(`/orders/${orderId}/cancel`),
    updateStatus: (orderId: number, newStatus: OrderStatus) =>
      client.patch<Order>(`/orders/${orderId}/status`, { new_status: newStatus }),
  };
};
