import type { Metadata } from "next";
import CartWorkspace from "@/components/cart/cart-workspace";
import RetryButton from "@/components/ui/retry-button";
import Recommendations from "@/components/products/recommendations";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { PageIntro, PageShell } from "@/components/ui/page-intro";
import { getSessionToken } from "@/lib/session";
import type { CartSummary, Product } from "@/lib/types";
import { cartService } from "@/services/cart-service";
import { catalogService } from "@/services/catalog-service";

export const metadata: Metadata = { title: "Cart" };

const LOGIN_HREF = "/auth/login?redirectTo=%2Fcart";
const REGISTER_HREF = "/auth/register?redirectTo=%2Fcart";

const loadCart = async (token: string): Promise<CartSummary | null> => {
  try {
    return await cartService(token).getCart();
  } catch (error) {
    console.error("Could not load cart", error);
    return null;
  }
};

const loadRecommendations = async (token: string, cart: CartSummary): Promise<Product[]> => {
  if (!cart.items.length) return [];
  const inCart = new Set(cart.items.map((item) => item.product_id));
  try {
    const products = await catalogService(token).getCartRecommendations(8);
    return products.filter((product) => !inCart.has(product.id)).slice(0, 4);
  } catch {
    // Recommendations are a bonus; the cart still works without them.
    return [];
  }
};

export default async function CartPage() {
  const token = await getSessionToken();

  if (!token) {
    return (
      <PageShell className="pb-24">
        <PageIntro title="Your cart" />
        <div className="mt-10">
          <EmptyState
            title="Sign in to see your cart"
            action={
              <>
                <LinkButton href={LOGIN_HREF}>Sign in</LinkButton>
                <LinkButton href={REGISTER_HREF} variant="secondary">
                  Create account
                </LinkButton>
              </>
            }
          >
            Your cart is saved to your account, so it follows you from your phone to your desk.
          </EmptyState>
        </div>
      </PageShell>
    );
  }

  const cart = await loadCart(token);

  if (!cart) {
    return (
      <PageShell className="pb-24">
        <PageIntro title="Your cart" />
        <div className="mt-10">
          <Notice tone="error" title="Your cart didn't load" action={<RetryButton />}>
            The shop couldn&apos;t reach your cart just now. Nothing in it has changed.
          </Notice>
        </div>
      </PageShell>
    );
  }

  const recommendations = await loadRecommendations(token, cart);

  return (
    <PageShell className="pb-24">
      <CartWorkspace cart={cart} />
      {recommendations.length > 0 && (
        <div className="mt-20">
          <Recommendations
            products={recommendations}
            title="Goes well with your cart"
            description="Picked from what's already in your cart."
          />
        </div>
      )}
    </PageShell>
  );
}
