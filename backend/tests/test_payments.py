from types import SimpleNamespace

import pytest
from fastapi import HTTPException
from starlette.requests import Request

from app.payment import routes as payment_routes
from app.models.order import Order, OrderStatus
from app.models.payment import Payment, PaymentMethod, PaymentStatus
from app.payment.service import PaymentService


class FakeResult:
    def __init__(self, value):
        self.value = value

    def scalar_one_or_none(self):
        return self.value


class FakeSession:
    def __init__(self, order, payment=None):
        self.order = order
        self.payment = payment
        self.commits = 0

    async def execute(self, statement):
        model = statement.column_descriptions[0]["entity"]
        if model is Order:
            return FakeResult(self.order)
        if model is Payment:
            return FakeResult(self.payment)
        raise AssertionError(f"Unexpected query: {statement}")

    def add(self, value):
        if isinstance(value, Payment):
            self.payment = value

    async def commit(self):
        self.commits += 1

    async def refresh(self, _value):
        return None


@pytest.mark.asyncio
async def test_payment_intent_uses_async_client_and_order_idempotency_key():
    order = Order(
        id=12,
        user_id=7,
        total_amount=12.345,
        status=OrderStatus.PENDING,
        shipping_address="1 Main Street",
        payment_method="card",
    )
    session = FakeSession(order)
    service = PaymentService("sk_test_example")
    request = {}

    async def create_async(params, options=None):
        request["params"] = params
        request["options"] = options
        return SimpleNamespace(id="pi_test", client_secret="pi_secret")

    service.stripe_client = SimpleNamespace(
        v1=SimpleNamespace(
            payment_intents=SimpleNamespace(create_async=create_async)
        )
    )

    payment = await service.create_payment_intent(
        order_id=12,
        user_id=7,
        payment_method=PaymentMethod.CARD,
        session=session,
    )

    assert request["params"]["amount"] == 1235
    assert request["params"]["metadata"] == {"order_id": "12", "user_id": "7"}
    assert request["options"] == {"idempotency_key": "order-12-payment"}
    assert payment.stripe_payment_intent_id == "pi_test"


@pytest.mark.asyncio
async def test_payment_intent_retry_returns_existing_payment_after_cod_confirmation():
    order = Order(
        id=12,
        user_id=7,
        total_amount=12.34,
        status=OrderStatus.CONFIRMED,
        shipping_address="1 Main Street",
        payment_method="cash_on_delivery",
    )
    payment = Payment(
        id=21,
        order_id=12,
        amount=12.34,
        payment_method=PaymentMethod.CASH_ON_DELIVERY,
        status=PaymentStatus.PENDING,
    )
    session = FakeSession(order, payment)
    service = PaymentService("")

    result = await service.create_payment_intent(
        order_id=12,
        user_id=7,
        payment_method=PaymentMethod.CASH_ON_DELIVERY,
        session=session,
    )

    assert result is payment
    assert session.commits == 0


@pytest.mark.asyncio
async def test_refunded_payment_cannot_be_retried():
    order = Order(
        id=12,
        user_id=7,
        total_amount=12.34,
        status=OrderStatus.CONFIRMED,
        shipping_address="1 Main Street",
        payment_method="card",
    )
    payment = Payment(
        id=21,
        order_id=12,
        stripe_payment_intent_id="pi_test",
        amount=12.34,
        payment_method=PaymentMethod.CARD,
        status=PaymentStatus.REFUNDED,
    )
    service = PaymentService("")

    with pytest.raises(HTTPException) as exc_info:
        await service.create_payment_intent(
            order_id=12,
            user_id=7,
            payment_method=PaymentMethod.CARD,
            session=FakeSession(order, payment),
        )

    assert exc_info.value.status_code == 409


@pytest.mark.asyncio
async def test_card_payment_is_unavailable_without_stripe_key():
    order = Order(
        id=12,
        user_id=7,
        total_amount=12.34,
        status=OrderStatus.PENDING,
        shipping_address="1 Main Street",
        payment_method="card",
    )
    service = PaymentService("")

    with pytest.raises(HTTPException) as exc_info:
        await service.create_payment_intent(
            order_id=12,
            user_id=7,
            payment_method=PaymentMethod.CARD,
            session=FakeSession(order),
        )

    assert exc_info.value.status_code == 503


@pytest.mark.asyncio
async def test_late_failure_event_does_not_regress_succeeded_payment():
    order = Order(
        id=12,
        user_id=7,
        total_amount=12.34,
        status=OrderStatus.CONFIRMED,
        shipping_address="1 Main Street",
        payment_method="card",
    )
    payment = Payment(
        id=21,
        order_id=12,
        stripe_payment_intent_id="pi_test",
        amount=12.34,
        currency="usd",
        payment_method=PaymentMethod.CARD,
        status=PaymentStatus.SUCCEEDED,
    )
    session = FakeSession(order, payment)
    service = PaymentService("")

    result = await service.handle_payment_webhook(
        payment_intent_id="pi_test",
        status=PaymentStatus.FAILED,
        amount_cents=1234,
        received_amount_cents=None,
        currency="usd",
        order_id="12",
        session=session,
    )

    assert result.status == PaymentStatus.SUCCEEDED
    assert session.commits == 0


@pytest.mark.asyncio
async def test_webhook_rejects_amount_mismatch():
    payment = Payment(
        id=21,
        order_id=12,
        stripe_payment_intent_id="pi_test",
        amount=12.34,
        currency="usd",
        payment_method=PaymentMethod.CARD,
        status=PaymentStatus.PENDING,
    )
    service = PaymentService("")

    with pytest.raises(HTTPException) as exc_info:
        await service.handle_payment_webhook(
            payment_intent_id="pi_test",
            status=PaymentStatus.SUCCEEDED,
            amount_cents=1,
            received_amount_cents=1,
            currency="usd",
            order_id="12",
            session=FakeSession(None, payment),
        )

    assert exc_info.value.status_code == 400


@pytest.mark.asyncio
async def test_webhook_requires_signature(monkeypatch):
    monkeypatch.setattr(payment_routes, "STRIPE_WEBHOOK_SECRET", "whsec_test")

    async def receive():
        return {"type": "http.request", "body": b"", "more_body": False}

    request = Request(
        {
            "type": "http",
            "http_version": "1.1",
            "method": "POST",
            "scheme": "https",
            "path": "/v1/payment/webhook",
            "query_string": b"",
            "headers": [],
            "server": ("test", 443),
            "client": ("test", 1),
        },
        receive,
    )

    with pytest.raises(HTTPException) as exc_info:
        await payment_routes.stripe_webhook(request, session=None)

    assert exc_info.value.status_code == 400
