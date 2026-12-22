const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

export const formatPrice = (value: number) => currency.format(value);

export const formatDate = (value?: string) => (value ? date.format(new Date(value)) : "");

export const titleCase = (value: string) =>
  value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

const PAYMENT_LABELS: Record<string, string> = {
  cash_on_delivery: "Cash on delivery",
  card: "Card",
  bank_transfer: "Bank transfer",
};

export const paymentMethodLabel = (method: string) => PAYMENT_LABELS[method] ?? titleCase(method);
