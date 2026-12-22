from fastapi import APIRouter, Query

from app.auth.dependencies import admin_user_data, optional_user_data
from app.db.main import sessionInstance
from app.models.product import ProductCreate
from app.products.service import ProductService

product_router = APIRouter()
product_service = ProductService()


@product_router.get("/products")
async def fetch_products(
    session: sessionInstance,
    user: optional_user_data,
    search: str | None = Query(default=None, max_length=100),
    category_id: int | None = None,
    include_inactive: bool = False,
):
    # Hidden products are only listed for admins who explicitly ask for them.
    show_inactive = include_inactive and bool(user and user.admin)
    return await product_service.fetch_all_products(
        session, search=search, category_id=category_id, include_inactive=show_inactive
    )


@product_router.post("/products", status_code=201)
async def post_products(product: ProductCreate, session: sessionInstance, _: admin_user_data):
    return await product_service.add_product(product, session)


@product_router.get("/products/{product_id}")
async def fetch_product(product_id: int, session: sessionInstance, user: optional_user_data):
    return await product_service.fetch_product(
        product_id, session, include_inactive=bool(user and user.admin)
    )


@product_router.put("/products/{product_id}")
async def update_product(
    product_id: int, product: ProductCreate, session: sessionInstance, _: admin_user_data
):
    return await product_service.update_product(product_id, product, session)


@product_router.delete("/products/{product_id}")
async def delete_product(product_id: int, session: sessionInstance, _: admin_user_data):
    return await product_service.delete_product(product_id, session)
