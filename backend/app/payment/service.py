import logging
from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP
from typing import Optional
from fastapi import HTTPException
from sqlmodel import select
import stripe
from sqlmodel.ext.asyncio.session import AsyncSession

from app.models.order import Order, OrderStatus
from app.models.payment import Payment, PaymentStatus, PaymentMethod

logger = logging.getLogger(__name__)


class PaymentService:
    def __init__(self, stripe_api_key: str):
        self.stripe_enabled = bool(stripe_api_key) and "YOUR_KEY_HERE" not in stripe_api_key
        self.stripe_client = (
            stripe.StripeClient(stripe_api_key, max_network_retries=2)
            if self.stripe_enabled
            else None
        )

    async def create_payment_intent(
        self,
        order_id: int,
        user_id: int,
        payment_method: PaymentMethod,
        session: AsyncSession,
    ) -> Payment:
        """Create a Stripe Payment Intent for an order"""

        statement = select(Order).where(Order.id == order_id)
        result = await session.execute(statement)
        order = result.scalar_one_or_none()

        if not order:
            raise HTTPException(status_code=404, detail="Order not found")

        if order.user_id != user_id:
            raise HTTPException(status_code=403, detail="Access denied")
        if order.payment_method != payment_method.value:
            raise HTTPException(
                status_code=409,
                detail="Payment method does not match the order.",
            )

        statement = select(Payment).where(Payment.order_id == order_id)
        result = await session.execute(statement)
        existing_payment = result.scalar_one_or_none()

        if existing_payment:
            if existing_payment.payment_method != payment_method:
                raise HTTPException(
                    status_code=409,
                    detail="A different payment method was already selected for this order",
                )
            if existing_payment.status in {
                PaymentStatus.SUCCEEDED,
                PaymentStatus.REFUNDED,
            }:
                raise HTTPException(
                    status_code=409, detail="Payment is already complete or refunded"
                )
            if order.status == OrderStatus.CANCELLED:
                raise HTTPException(status_code=409, detail="Order has been cancelled")
            return existing_payment

        if order.status != OrderStatus.PENDING:
            raise HTTPException(
                status_code=400, detail="Can only create payment for pending orders"
            )

        if payment_method not in {PaymentMethod.CASH_ON_DELIVERY, PaymentMethod.CARD}:
            raise HTTPException(
                status_code=400, detail="This payment method is not available yet"
            )

        # cod
        if payment_method == PaymentMethod.CASH_ON_DELIVERY:
            new_payment = Payment(
                order_id=order_id,
                amount=order.total_amount,
                payment_method=PaymentMethod.CASH_ON_DELIVERY,
                status=PaymentStatus.PENDING,
            )

            session.add(new_payment)

            order.status = OrderStatus.CONFIRMED
            order.updated_at = datetime.now()
            session.add(order)
            await session.commit()
            await session.refresh(new_payment)
            return new_payment

        # stripe (requires a valid API key)
        if not self.stripe_enabled or self.stripe_client is None:
            raise HTTPException(
                status_code=503, detail="Card payments are temporarily unavailable."
            )

        amount = Decimal(str(order.total_amount)).quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )
        try:
            payment_intent = await self.stripe_client.v1.payment_intents.create_async(
                {
                    "amount": int(amount * 100),
                    "currency": "usd",
                    "metadata": {
                        "order_id": str(order_id),
                        "user_id": str(user_id),
                    },
                    "automatic_payment_methods": {"enabled": True},
                },
                options={"idempotency_key": f"order-{order_id}-payment"},
            )

            new_payment = Payment(
                order_id=order_id,
                stripe_payment_intent_id=payment_intent.id,
                stripe_client_secret=payment_intent.client_secret,
                amount=float(amount),
                currency="usd",
                payment_method=payment_method,
                status=PaymentStatus.PENDING,
            )
            session.add(new_payment)
            await session.commit()
            await session.refresh(new_payment)

            return new_payment

        except stripe.StripeError as exc:
            logger.warning(
                "Stripe PaymentIntent creation failed for order %s (request_id=%s)",
                order_id,
                getattr(exc, "request_id", None),
            )
            raise HTTPException(
                status_code=502, detail="Unable to initialize card payment."
            ) from exc

    async def handle_payment_webhook(
        self,
        payment_intent_id: str,
        status: PaymentStatus,
        amount_cents: int,
        received_amount_cents: Optional[int],
        currency: str,
        order_id: Optional[str],
        session: AsyncSession,
    ) -> Optional[Payment]:
        """Apply verified Stripe events without regressing terminal payment state."""
        statement = select(Payment).where(
            Payment.stripe_payment_intent_id == payment_intent_id
        )
        result = await session.execute(statement)
        payment = result.scalar_one_or_none()

        if not payment:
            # Not ours (e.g. another integration on the same Stripe account).
            # Acknowledge it so Stripe doesn't keep retrying.
            logger.info("Ignoring Stripe event for unknown PaymentIntent %s", payment_intent_id)
            return None

        expected_cents = int(
            Decimal(str(payment.amount)).quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            )
            * 100
        )
        if (
            amount_cents != expected_cents
            or (
                status == PaymentStatus.SUCCEEDED
                and received_amount_cents != expected_cents
            )
            or currency.lower() != payment.currency.lower()
            or order_id != str(payment.order_id)
        ):
            raise HTTPException(
                status_code=400, detail="Payment event does not match the stored order"
            )

        if payment.status == PaymentStatus.REFUNDED:
            return payment

        if status == PaymentStatus.SUCCEEDED:
            payment.status = PaymentStatus.SUCCEEDED

            # Update order status
            statement = select(Order).where(Order.id == payment.order_id)
            result = await session.execute(statement)
            order = result.scalar_one_or_none()

            if order and order.status == OrderStatus.PENDING:
                order.status = OrderStatus.CONFIRMED
                order.updated_at = datetime.now()
                session.add(order)

        elif status == PaymentStatus.PROCESSING:
            if payment.status == PaymentStatus.SUCCEEDED:
                return payment
            payment.status = PaymentStatus.PROCESSING

        elif status == PaymentStatus.FAILED:
            if payment.status == PaymentStatus.SUCCEEDED:
                return payment
            payment.status = PaymentStatus.FAILED

        payment.updated_at = datetime.now()
        session.add(payment)
        await session.commit()
        await session.refresh(payment)

        return payment

    async def get_payment_by_order(
        self, order_id: int, user_id: int, session: AsyncSession
    ) -> Optional[Payment]:
        statement = select(Order).where(Order.id == order_id)
        result = await session.execute(statement)
        order = result.scalar_one_or_none()

        if not order:
            raise HTTPException(status_code=404, detail="Order not found")

        if order.user_id != user_id:
            raise HTTPException(status_code=403, detail="Access denied")

        statement = select(Payment).where(Payment.order_id == order_id)
        result = await session.execute(statement)
        payment = result.scalar_one_or_none()

        return payment

    async def refund_payment(self, payment_id: int, session: AsyncSession) -> Payment:
        """Refund a payment (admin only)"""
        statement = select(Payment).where(Payment.id == payment_id)
        result = await session.execute(statement)
        payment = result.scalar_one_or_none()

        if not payment:
            raise HTTPException(status_code=404, detail="Payment not found")

        if payment.status != PaymentStatus.SUCCEEDED:
            raise HTTPException(
                status_code=400, detail="Can only refund succeeded payments"
            )
        if payment.stripe_payment_intent_id:
            if not self.stripe_enabled or self.stripe_client is None:
                raise HTTPException(
                    status_code=503, detail="Stripe refunds are temporarily unavailable."
                )
            try:
                await self.stripe_client.v1.refunds.create_async(
                    {"payment_intent": payment.stripe_payment_intent_id},
                    options={"idempotency_key": f"payment-{payment.id}-refund"},
                )
            except stripe.StripeError as exc:
                logger.warning(
                    "Stripe refund failed for payment %s (request_id=%s)",
                    payment_id,
                    getattr(exc, "request_id", None),
                )
                raise HTTPException(
                    status_code=502, detail="Unable to process refund."
                ) from exc

        # Update payment status
        payment.status = PaymentStatus.REFUNDED
        payment.updated_at = datetime.now()
        session.add(payment)
        await session.commit()
        await session.refresh(payment)

        return payment
