import Link from "next/link";
import CartItemCard, { CartLine } from "@/components/cart/cart-item-card";
import CheckoutForm from "@/components/cart/checkout-form";
import Recommendations from "@/components/products/recommendations";
import { cartService } from "@/services/cart-service";
import { catalogService } from "@/services/catalog-service";
import { getSessionToken } from "@/lib/session";

type CartData =
  | { status: "signed-out" }
  | { status: "unavailable" }
  | {
      status: "ready";
      summary: Awaited<ReturnType<ReturnType<typeof cartService>["getCart"]>>;
      lines: CartLine[];
      recommendations: Awaited<ReturnType<ReturnType<typeof catalogService>["getCartRecommendations"]>>;
    };

const buildCartLines = async (): Promise<CartData> => {
  const token = await getSessionToken();
  if (!token) return { status: "signed-out" };

  const cartApi = cartService(token);
  const catalog = catalogService(token);
  let summary: Awaited<ReturnType<typeof cartApi.getCart>>;
  try {
    summary = await cartApi.getCart();
  } catch (error) {
    console.error("Could not load cart", error);
    return { status: "unavailable" };
  }

  const productLookups = await Promise.all(
    summary.items.map((item) =>
      catalog.getProduct(item.product_id).catch(() => null)
    )
  );

  const lines: CartLine[] = summary.items.map((item, index) => {
    const product = productLookups[index];
    return {
      id: item.id,
      name: product?.name ?? `Product ${item.product_id}`,
      productId: item.product_id,
      quantity: item.quantity,
      price: item.price_at_time,
      image: product?.image_url,
    };
  });

  const recommendations =
    lines.length > 0
      ? await catalog.getCartRecommendations(6).catch(() => [])
      : [];

  return { status: "ready", summary, lines, recommendations };
};

export default async function CartPage() {
  const cartData = await buildCartLines();

  if (cartData.status === "signed-out") {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-700 shadow-lg">
        <h2 className="text-2xl font-semibold text-slate-900">Your cart awaits</h2>
        <p className="mt-2">Sign in to start collecting items across the store.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link href="/auth/login?redirectTo=%2Fcart" className="inline-flex min-h-11 items-center rounded-full bg-slate-900 px-4 text-white">
            Sign in
          </Link>
          <Link href="/auth/register?redirectTo=%2Fcart" className="inline-flex min-h-11 items-center rounded-full border border-slate-200 px-4 text-slate-900">
            Create account
          </Link>
          <Link href="/#catalog" className="inline-flex min-h-11 items-center rounded-full border border-slate-200 px-4 text-slate-900">
            Explore products
          </Link>
        </div>
      </div>
    );
  }

  if (cartData.status === "unavailable") {
    return (
      <div role="alert" className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center text-amber-950 shadow-lg">
        <h1 className="text-2xl font-semibold">We couldn’t load your cart</h1>
        <p className="mt-2 text-sm">We couldn’t reach the cart service. Check your connection and try again.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link href="/cart" className="inline-flex min-h-11 items-center rounded-full bg-slate-900 px-4 text-white">
            Try again
          </Link>
          <Link href="/" className="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-4 text-slate-900">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  const { summary, lines, recommendations } = cartData;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-emerald-700">Cart</p>
        <h1 className="text-3xl font-semibold text-slate-900">Items selected</h1>
        <p className="text-slate-600">
          {summary.item_count} products · ${summary.total.toFixed(2)} subtotal
        </p>
      </div>

      {lines.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-700 shadow-lg">
          <h2 className="text-xl font-semibold text-slate-900">Your cart is empty</h2>
          <p className="mt-2">Explore the catalog and add something you love.</p>
          <Link href="/#catalog" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-slate-900 px-4 text-white">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-4">
              {lines.map((line) => (
                <CartItemCard key={line.id} line={line} />
              ))}
            </div>
            <CheckoutForm />
          </div>
          {!!recommendations.length && (
            <Recommendations products={recommendations} />
          )}
        </div>
      )}
    </div>
  );
}
