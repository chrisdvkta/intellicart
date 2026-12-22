from datetime import datetime

from fastapi import HTTPException
from sqlalchemy import func
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from app.models.category import Category, CategoryCreate
from app.models.product import Product


class CategoryService:
    async def get_all_categories(self, session: AsyncSession, include_inactive: bool = False):
        statement = select(Category).order_by(Category.id)
        if not include_inactive:
            statement = statement.where(Category.is_active.is_(True))
        result = await session.execute(statement)
        categories = result.scalars().all()
        return {"categories": categories, "item_count": len(categories)}

    async def get_category_by_id(self, category_id: int, session: AsyncSession) -> Category:
        category = await session.get(Category, category_id)
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")
        return category

    async def _ensure_unique_name(self, name: str, session: AsyncSession) -> None:
        result = await session.execute(
            select(Category).where(func.lower(Category.name) == name.lower())
        )
        if result.scalar_one_or_none():
            raise HTTPException(status_code=409, detail="Category with this name already exists")

    async def create_category(self, data: CategoryCreate, session: AsyncSession) -> Category:
        await self._ensure_unique_name(data.name, session)
        category = Category(**data.model_dump())
        session.add(category)
        await session.commit()
        await session.refresh(category)
        return category

    async def update_category(
        self, category_id: int, data: CategoryCreate, session: AsyncSession
    ) -> Category:
        category = await self.get_category_by_id(category_id, session)
        if data.name.lower() != category.name.lower():
            await self._ensure_unique_name(data.name, session)

        for key, value in data.model_dump().items():
            setattr(category, key, value)
        category.updated_at = datetime.now()
        session.add(category)
        await session.commit()
        await session.refresh(category)
        return category

    async def delete_category(self, category_id: int, session: AsyncSession) -> dict:
        category = await self.get_category_by_id(category_id, session)
        in_use = await session.execute(
            select(func.count()).select_from(Product).where(Product.category_id == category_id)
        )
        if in_use.scalar_one():
            raise HTTPException(
                status_code=409,
                detail="Move or delete this category's products before deleting it.",
            )
        await session.delete(category)
        await session.commit()
        return {"message": "Category deleted successfully"}
