from fastapi import APIRouter

from app.auth.dependencies import admin_user_data, optional_user_data
from app.category.service import CategoryService
from app.db.main import sessionInstance
from app.models.category import CategoryCreate

category_router = APIRouter()
category_service = CategoryService()


@category_router.get("/categories")
async def get_categories(session: sessionInstance, user: optional_user_data):
    return await category_service.get_all_categories(
        session, include_inactive=bool(user and user.admin)
    )


@category_router.post("/categories", status_code=201)
async def create_category(category: CategoryCreate, session: sessionInstance, _: admin_user_data):
    return await category_service.create_category(category, session)


@category_router.get("/categories/{category_id}")
async def get_category(category_id: int, session: sessionInstance):
    return await category_service.get_category_by_id(category_id, session)


@category_router.put("/categories/{category_id}")
async def update_category(
    category_id: int, category: CategoryCreate, session: sessionInstance, _: admin_user_data
):
    return await category_service.update_category(category_id, category, session)


@category_router.delete("/categories/{category_id}")
async def delete_category(category_id: int, session: sessionInstance, _: admin_user_data):
    return await category_service.delete_category(category_id, session)
