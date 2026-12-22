"""End-to-end API tests against a real PostgreSQL database.

Skipped unless TEST_DATABASE_URL is set; conftest.py points the app at it.
Run with a throwaway database, because each test wipes all tables:

    docker run -d --rm -e POSTGRES_PASSWORD=test -e POSTGRES_DB=ic -p 55432:5432 postgres:16
    TEST_DATABASE_URL=postgresql://postgres:test@localhost:55432/ic uv run pytest
"""

import asyncio
import os

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy import text

pytestmark = pytest.mark.skipif(
    not os.environ.get("TEST_DATABASE_URL"), reason="TEST_DATABASE_URL not set"
)

ADMIN = {"email": "admin@example.com", "password": "admin-password-long-enough"}


@pytest_asyncio.fixture
async def client():
    from app.db.main import engine, init_db
    from app.main import app
    from sqlmodel import SQLModel

    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.drop_all)
    await init_db()

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test/v1") as http:
        yield http
    # asyncpg connections are bound to this test's event loop.
    await engine.dispose()


async def login(client: AsyncClient, email: str, password: str) -> dict:
    res = await client.post("/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200, res.text
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


async def new_user(client: AsyncClient, email: str) -> dict:
    res = await client.post(
        "/auth/register", json={"email": email, "password": "password123", "name": "Shopper"}
    )
    assert res.status_code == 201, res.text
    return await login(client, email, "password123")


async def product(client: AsyncClient, product_id: int, headers: dict | None = None) -> dict:
    res = await client.get(f"/products/{product_id}", headers=headers or {})
    assert res.status_code == 200, res.text
    return res.json()


async def checkout(client: AsyncClient, headers: dict):
    return await client.post(
        "/orders/from-cart",
        headers=headers,
        json={"shipping_address": "1 Test Street, Testville", "payment_method": "cash_on_delivery"},
    )


@pytest.mark.asyncio
async def test_seed_catalog_and_public_visibility(client):
    from app.db.seed_data import PRODUCTS

    products = (await client.get("/products")).json()
    assert len(products) == len(PRODUCTS)
    assert all(p["image_url"].startswith("https://images.unsplash.com/") for p in products)

    admin = await login(client, **ADMIN)
    target = products[0]
    target_update = {k: target[k] for k in ("name", "description", "price", "stock_quantity", "category_id", "image_url")}
    res = await client.put(
        f"/products/{target['id']}", headers=admin, json={**target_update, "is_active": False}
    )
    assert res.status_code == 200

    public_ids = {p["id"] for p in (await client.get("/products")).json()}
    assert target["id"] not in public_ids
    assert (await client.get(f"/products/{target['id']}")).status_code == 404

    admin_list = (await client.get("/products?include_inactive=true", headers=admin)).json()
    assert target["id"] in {p["id"] for p in admin_list}
    # A non-admin can't opt into hidden products.
    shopper = await new_user(client, "peek@example.com")
    peek = (await client.get("/products?include_inactive=true", headers=shopper)).json()
    assert target["id"] not in {p["id"] for p in peek}


@pytest.mark.asyncio
async def test_search_treats_wildcards_literally(client):
    # Unescaped, "%_%" would match every product.
    assert (await client.get("/products", params={"search": "%_%"})).json() == []
    assert len((await client.get("/products", params={"search": "75%"})).json()) == 1
    assert len((await client.get("/products", params={"search": "lamp"})).json()) >= 1


@pytest.mark.asyncio
async def test_checkout_cancel_and_restock(client):
    shopper = await new_user(client, "buyer@example.com")
    before = await product(client, 1)

    res = await client.post("/cart/items", headers=shopper, json={"product_id": 1, "quantity": 2})
    assert res.status_code == 201
    cart = (await client.get("/cart", headers=shopper)).json()
    assert cart["item_count"] == 2
    assert cart["items"][0]["product"]["name"] == before["name"]
    assert cart["total"] == pytest.approx(before["price"] * 2)

    res = await checkout(client, shopper)
    assert res.status_code == 201, res.text
    order = res.json()
    assert order["total_amount"] == pytest.approx(before["price"] * 2)
    assert order["items"][0]["product_name"] == before["name"]
    assert (await product(client, 1))["stock_quantity"] == before["stock_quantity"] - 2
    assert (await client.get("/cart", headers=shopper)).json()["items"] == []

    res = await client.post(f"/orders/{order['id']}/cancel", headers=shopper)
    assert res.status_code == 200, res.text
    assert res.json()["status"] == "cancelled"
    assert (await product(client, 1))["stock_quantity"] == before["stock_quantity"]


@pytest.mark.asyncio
async def test_checkout_charges_current_price(client):
    shopper = await new_user(client, "price@example.com")
    admin = await login(client, **ADMIN)
    await client.post("/cart/items", headers=shopper, json={"product_id": 2, "quantity": 1})

    current = await product(client, 2)
    update = {k: current[k] for k in ("name", "description", "stock_quantity", "category_id", "image_url", "is_active")}
    await client.put("/products/2", headers=admin, json={**update, "price": 99.0})

    order = (await checkout(client, shopper)).json()
    assert order["total_amount"] == pytest.approx(99.0)


@pytest.mark.asyncio
async def test_admin_status_flow(client):
    shopper = await new_user(client, "flow@example.com")
    admin = await login(client, **ADMIN)
    stock = (await product(client, 3))["stock_quantity"]
    await client.post("/cart/items", headers=shopper, json={"product_id": 3, "quantity": 1})
    order = (await checkout(client, shopper)).json()

    async def move(status):
        return await client.patch(
            f"/orders/{order['id']}/status", headers=admin, json={"new_status": status}
        )

    assert (await move("confirmed")).status_code == 200
    assert (await move("pending")).status_code == 400  # no going backwards
    assert (await move("delivered")).status_code == 400  # no skipping steps
    assert (await move("cancelled")).json()["status"] == "cancelled"
    assert (await product(client, 3))["stock_quantity"] == stock
    assert (await move("confirmed")).status_code == 400  # cancelled is final

    # Customers can't use the admin endpoint.
    res = await client.patch(
        f"/orders/{order['id']}/status", headers=shopper, json={"new_status": "shipped"}
    )
    assert res.status_code == 403


@pytest.mark.asyncio
async def test_concurrent_checkouts_cannot_oversell(client):
    admin = await login(client, **ADMIN)
    current = await product(client, 4)
    update = {k: current[k] for k in ("name", "description", "price", "category_id", "image_url", "is_active")}
    await client.put("/products/4", headers=admin, json={**update, "stock_quantity": 1})

    shoppers = [await new_user(client, f"race{i}@example.com") for i in range(4)]
    for headers in shoppers:
        res = await client.post("/cart/items", headers=headers, json={"product_id": 4, "quantity": 1})
        assert res.status_code == 201

    results = await asyncio.gather(*(checkout(client, h) for h in shoppers))
    assert sorted(r.status_code for r in results) == [201, 400, 400, 400]
    assert (await product(client, 4))["stock_quantity"] == 0


@pytest.mark.asyncio
async def test_orders_are_private(client):
    owner = await new_user(client, "owner@example.com")
    other = await new_user(client, "other@example.com")
    await client.post("/cart/items", headers=owner, json={"product_id": 5, "quantity": 1})
    order = (await checkout(client, owner)).json()

    assert (await client.get(f"/orders/{order['id']}", headers=other)).status_code == 404
    assert (await client.post(f"/orders/{order['id']}/cancel", headers=other)).status_code == 404
    assert (await client.get("/orders/all", headers=owner)).status_code == 403


@pytest.mark.asyncio
async def test_category_and_product_deletion_rules(client):
    admin = await login(client, **ADMIN)

    # A category with products is protected.
    assert (await client.delete("/categories/1", headers=admin)).status_code == 409

    res = await client.post(
        "/categories", headers=admin, json={"name": "Temporary", "description": "Short-lived"}
    )
    assert res.status_code == 201
    category_id = res.json()["id"]
    assert (await client.delete(f"/categories/{category_id}", headers=admin)).status_code == 200
    assert (await client.get(f"/categories/{category_id}")).status_code == 404

    # A product that was ordered can't be hard-deleted.
    shopper = await new_user(client, "ordered@example.com")
    await client.post("/cart/items", headers=shopper, json={"product_id": 6, "quantity": 1})
    await checkout(client, shopper)
    assert (await client.delete("/products/6", headers=admin)).status_code == 409


@pytest.mark.asyncio
async def test_login_rejects_passwordless_accounts(client):
    from app.db.main import SessionLocal

    async with SessionLocal() as session:
        await session.execute(
            text("INSERT INTO users (email, name, admin, status) VALUES ('g@example.com', 'G', false, 1)")
        )
        await session.commit()
    res = await client.post("/auth/login", json={"email": "g@example.com", "password": "anything"})
    assert res.status_code == 401
