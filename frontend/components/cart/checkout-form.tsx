"use client";

import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { checkoutAction, type CheckoutResult } from "@/app/actions/order";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { useToast } from "@/components/ui/toast-provider";
import { STRIPE_PUBLISHABLE_KEY } from "@/lib/site";
import type { PaymentMethod } from "@/lib/types";

// Created once per page load; Elements must receive a stable promise.
const stripePromise = STRIPE_PUBLISHABLE_KEY ? loadStripe(STRIPE_PUBLISHABLE_KEY) : null;
const STRIPE_READY = Boolean(STRIPE_PUBLISHABLE_KEY);

const initialState: CheckoutResult = {};

type Props = {
  /** A line is inactive or over stock; the API would reject the order. */
  blocked: boolean;
  /** Called as the form submits, before the server empties the cart. */
  onSubmitStart: () => void;
};

export default function CheckoutForm(props: Props) {
  // Elements renders even without a key so cash on delivery always works.
  return (
    <Elements stripe={stripePromise}>
      <CheckoutFormContents {...props} />
    </Elements>
  );
}

function CheckoutFormContents({ blocked, onSubmitStart }: Props) {
  const router = useRouter();
  const { push } = useToast();
  const stripe = useStripe();
  const elements = useElements();

  const [state, formAction, submitting] = useActionState(checkoutAction, initialState);
  const [method, setMethod] = useState<PaymentMethod>("cash_on_delivery");
  const [cardError, setCardError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const handledResult = useRef<CheckoutResult | null>(null);
  const confirmedKey = useRef<string | null>(null);

  const orderId = state.orderId;
  const orderCreated = Boolean(orderId);
  const busy = submitting || confirming;

  const finish = (id: number, message: string) => {
    push(message, "success");
    router.push(`/orders?placed=${id}`);
  };

  // React to each new action result once: errors toast, cash orders go straight to orders.
  useEffect(() => {
    if (handledResult.current === state || state === initialState) return;
    handledResult.current = state;
    if (state.error) push(state.error, "error");
    else if (state.orderId && state.paymentMethod !== "card") finish(state.orderId, `Order #${state.orderId} placed`);
    // Deps: runs per action result only
  }, [state]);

  // Card orders: confirm the PaymentIntent in the browser with the card the shopper entered.
  useEffect(() => {
    const { clientSecret, orderId: id } = state;
    if (state.paymentMethod !== "card" || !clientSecret || !id || !stripe || !elements) return;
    const key = `${clientSecret}:${attempt}`;
    if (confirmedKey.current === key) return;
    confirmedKey.current = key;

    const card = elements.getElement(CardElement);
    if (!card) {
      setCardError("Enter your card details to pay.");
      return;
    }

    setConfirming(true);
    setCardError(null);
    stripe
      .confirmCardPayment(clientSecret, { payment_method: { card } })
      .then((result) => {
        if (result.error) {
          const message = result.error.message ?? "Your card was declined. Check the details and try again.";
          setCardError(message);
          push(message, "error");
        } else if (result.paymentIntent?.status === "succeeded") {
          finish(id, `Order #${id} paid`);
        } else {
          finish(id, `Order #${id} placed. Payment is processing.`);
        }
      })
      .catch(() => {
        const message = "Couldn't reach Stripe to confirm your card. Try again.";
        setCardError(message);
        push(message, "error");
      })
      .finally(() => setConfirming(false));
    // Deps: keyed on the client secret and retry attempt
  }, [state, stripe, elements, attempt]);

  const cardUnavailable = method === "card" && !STRIPE_READY;
  // The order exists but the PaymentIntent couldn't be created: resubmit for the same order.
  const needsPaymentSetup = orderCreated && state.paymentMethod === "card" && !state.clientSecret;
  const needsCardRetry = orderCreated && Boolean(state.clientSecret) && Boolean(cardError);

  let submitLabel = "Place order";
  if (submitting) submitLabel = orderCreated ? "Setting up payment…" : "Placing order…";
  else if (confirming) submitLabel = "Confirming payment…";
  else if (needsPaymentSetup) submitLabel = "Retry payment setup";

  return (
    <form action={formAction} onSubmit={onSubmitStart} className="space-y-6" aria-busy={busy}>
      <h2 className="type-heading text-xl">Checkout</h2>

      {orderCreated && (
        <Notice tone="info" title={`Order #${orderId} is saved`}>
          Your cart is now an order. Finish paying by card, or find it any time in your orders.
        </Notice>
      )}

      <Field label="Shipping address" htmlFor="shipping-address" hint="Street, city, and postal code.">
        <Textarea
          id="shipping-address"
          name="shipping_address"
          autoComplete="street-address"
          required={!orderCreated}
          minLength={5}
          rows={3}
          disabled={orderCreated}
          placeholder={"12 Lakeside Road\nKathmandu 44600"}
        />
      </Field>

      <fieldset disabled={orderCreated} className="space-y-3">
        <legend className="mb-1.5 text-sm font-semibold">Payment</legend>
        <PaymentOption
          value="cash_on_delivery"
          checked={method === "cash_on_delivery"}
          onSelect={setMethod}
          title="Cash on delivery"
          description="Pay when your order arrives."
          icon={<CashIcon />}
        />
        <PaymentOption
          value="card"
          checked={method === "card"}
          onSelect={setMethod}
          disabled={!STRIPE_READY}
          title="Card"
          description={STRIPE_READY ? "Visa, Mastercard, and more, through Stripe." : "Card payments aren't switched on for this shop yet."}
          icon={<CardIcon />}
        />
      </fieldset>
      {orderCreated && <input type="hidden" name="payment_method" value={state.paymentMethod ?? method} />}
      {orderCreated && <input type="hidden" name="existing_order_id" value={orderId} />}

      {method === "card" && STRIPE_READY && (
        <div className="space-y-1.5">
          <p id="card-label" className="text-sm font-semibold">
            Card details
          </p>
          <div
            aria-labelledby="card-label"
            className="rounded-2xl border border-mist bg-paper px-4 py-3.5 transition-colors focus-within:border-ultramarine focus-within:ring-4 focus-within:ring-ultramarine/12"
          >
            <CardElement
              options={{
                hidePostalCode: false,
                style: {
                  base: { color: "#23252d", fontSize: "16px", "::placeholder": { color: "#8a8e99" } },
                  invalid: { color: "#c4283c" },
                },
              }}
            />
          </div>
          <p className="text-sm text-slate">Stripe handles your card; it never touches our servers.</p>
        </div>
      )}

      {cardError && <Notice tone="error">{cardError}</Notice>}

      <div className="space-y-3">
        {needsCardRetry ? (
          <Button size="lg" className="w-full" disabled={busy} onClick={() => setAttempt((n) => n + 1)}>
            {confirming ? "Confirming payment…" : "Retry card payment"}
          </Button>
        ) : (
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={busy || blocked || cardUnavailable || (orderCreated && !needsPaymentSetup)}
          >
            {submitLabel}
          </Button>
        )}
        <p aria-live="polite" className="text-center text-sm text-slate">
          {blocked
            ? "Fix the items marked above to check out."
            : orderCreated
              ? null
              : "You won't be charged until you place the order."}
        </p>
      </div>
    </form>
  );
}

type PaymentOptionProps = {
  value: PaymentMethod;
  checked: boolean;
  onSelect: (value: PaymentMethod) => void;
  disabled?: boolean;
  title: string;
  description: string;
  icon: ReactNode;
};

function PaymentOption({ value, checked, onSelect, disabled, title, description, icon }: PaymentOptionProps) {
  const id = `payment-${value}`;
  return (
    <label
      htmlFor={id}
      className="flex min-h-18 cursor-pointer items-center gap-4 rounded-card border border-mist bg-paper p-4 transition-[border-color,background-color] duration-150 hover:border-slate/50 has-checked:border-ultramarine has-checked:bg-ultramarine/[0.04] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ultramarine has-disabled:cursor-not-allowed has-disabled:bg-haze/60 has-disabled:hover:border-mist"
    >
      <input
        id={id}
        type="radio"
        name="payment_method"
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onSelect(value)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="grid size-11 shrink-0 place-items-center rounded-full bg-haze text-graphite peer-checked:bg-ultramarine peer-checked:text-white peer-disabled:text-slate"
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold peer-disabled:text-slate">{title}</span>
        <span className="block text-sm text-slate">{description}</span>
      </span>
      <span
        aria-hidden
        className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-mist peer-checked:border-ultramarine peer-checked:[&>span]:scale-100"
      >
        <span className="size-2.5 scale-0 rounded-full bg-ultramarine transition-transform duration-150 ease-out-soft" />
      </span>
    </label>
  );
}

function CashIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M6 9.5v5M18 9.5v5" strokeLinecap="round" />
    </svg>
  );
}

function CardIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M2.5 9.5h19M6.5 15h4" strokeLinecap="round" />
    </svg>
  );
}
