export interface Category {
  id: number;
  name: string;
  description: string;
  image_url?: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CategoryInput {
  name: string;
  description: string;
  image_url?: string | null;
  is_active: boolean;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  category_id?: number | null;
  image_url: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export type ProductInput = Omit<Product, "id" | "created_at" | "updated_at">;

export interface CartProduct {
  id: number;
  name: string;
  image_url: string;
  price: number;
  stock_quantity: number;
  is_active: boolean;
}

export interface CartItem {
  id: number;
  cart_id: number;
  product_id: number;
  quantity: number;
  price_at_time: number;
  unit_price: number;
  line_total: number;
  product: CartProduct;
}

export interface CartSummary {
  cart: { id: number; user_id: number };
  items: CartItem[];
  total: number;
  /** Total number of units across all lines. */
  item_count: number;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export const ORDER_FLOW: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered"];

export interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  price_at_time: number;
  product_name?: string | null;
  image_url?: string | null;
}

export interface Order {
  id: number;
  user_id: number;
  total_amount: number;
  status: OrderStatus;
  shipping_address: string;
  payment_method: PaymentMethod;
  created_at?: string;
  updated_at?: string;
  items: OrderItem[];
}

export type PaymentMethod = "cash_on_delivery" | "card" | "bank_transfer";

export interface Payment {
  payment_id: number;
  order_id: number;
  amount: number;
  currency: string;
  status: string;
  client_secret?: string | null;
  payment_method: PaymentMethod;
}

export interface SessionUser {
  email: string;
  admin: boolean;
}

/** Shape every server action returns, so errors survive production builds. */
export type ActionResult = {
  ok?: boolean;
  success?: string;
  error?: string;
  /** Set when the action needs a signed-in user. */
  needsAuth?: boolean;
  redirectTo?: string;
};
