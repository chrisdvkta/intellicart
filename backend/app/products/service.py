from datetime import datetime

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from app.models.category import Category
from app.models.product import Product, ProductCreate


class ProductService:
    async def _ensure_category(self, category_id: int | None, session: AsyncSession) -> None:
        if category_id is None:
            return
        if not await session.get(Category, category_id):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Category with id {category_id} does not exist",
            )

    async def _get_or_404(self, product_id: int, session: AsyncSession) -> Product:
        product = await session.get(Product, product_id)
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with id {product_id} not found",
            )
        return product

    async def add_product(self, data: ProductCreate, session: AsyncSession) -> Product:
        await self._ensure_category(data.category_id, session)
        product = Product(**data.model_dump())
        session.add(product)
        await session.commit()
        await session.refresh(product)
        return product

    async def fetch_all_products(
        self,
        session: AsyncSession,
        search: str | None = None,
        category_id: int | None = None,
        include_inactive: bool = False,
    ):
        statement = select(Product)
        if not include_inactive:
            statement = statement.where(Product.is_active.is_(True))
        if search and search.strip():
            # Escape LIKE wildcards so user input is matched literally.
            term = search.strip().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
            pattern = f"%{term}%"
            statement = statement.where(
                Product.name.ilike(pattern, escape="\\")
                | Product.description.ilike(pattern, escape="\\")
            )
        if category_id is not None:
            statement = statement.where(Product.category_id == category_id)
        result = await session.execute(statement.order_by(Product.id))
        return result.scalars().all()

    async def fetch_product(
        self, product_id: int, session: AsyncSession, include_inactive: bool = False
    ) -> Product:
        product = await self._get_or_404(product_id, session)
        if not product.is_active and not include_inactive:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with id {product_id} not found",
            )
        return product

    async def update_product(
        self, product_id: int, data: ProductCreate, session: AsyncSession
    ) -> Product:
        product = await self._get_or_404(product_id, session)
        await self._ensure_category(data.category_id, session)
        for key, value in data.model_dump().items():
            setattr(product, key, value)
        product.updated_at = datetime.now()
        session.add(product)
        await session.commit()
        await session.refresh(product)
        return product

    async def delete_product(self, product_id: int, session: AsyncSession) -> dict:
        product = await self._get_or_404(product_id, session)
        try:
            await session.delete(product)
            await session.commit()
        except IntegrityError:
            await session.rollback()
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This product appears in carts or orders. Deactivate it instead.",
            )
        return {"message": "Product deleted successfully"}
