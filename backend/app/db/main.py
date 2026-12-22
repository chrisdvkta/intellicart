from typing import Annotated
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.ext.asyncio import async_sessionmaker
from sqlalchemy import text
from sqlmodel import SQLModel, select
from app.auth.utils import generate_hash
from app.models import cart, order, payment  # noqa: F401  (register tables)
from app.models.user import User
from app.config import Config
from app.models.category import Category
from app.models.product import Product
from app.db import seed_data

# pool_pre_ping recovers from connections a serverless Postgres has dropped while idle.
engine = create_async_engine(Config.DATABASE_URL, echo=False, pool_pre_ping=True)
SessionLocal = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)
    await seed_admin()
    await seed_demo_catalog()


async def seed_admin():
    admin_email = Config.ADMIN_EMAIL
    admin_password = Config.ADMIN_PASSWORD
    if not admin_email or not admin_password:
        return

    async with SessionLocal() as session:
        exists = await session.execute(
            select(User).where(User.email == admin_email)
        )
        if exists.scalar_one_or_none():
            return

        admin_user = User(
            email=admin_email,
            password=generate_hash(admin_password),
            name=Config.ADMIN_NAME,
            admin=True,
        )
        session.add(admin_user)
        await session.commit()


async def seed_demo_catalog():
    """Seed the demo catalog, but only into a completely empty catalog."""
    async with SessionLocal() as session:
        # Serialise concurrent cold starts so only one instance seeds.
        await session.execute(text("SELECT pg_advisory_xact_lock(20261222)"))
        has_products = (await session.execute(select(Product.id).limit(1))).first()
        has_categories = (await session.execute(select(Category.id).limit(1))).first()
        if has_products or has_categories:
            return

        categories = {data["name"]: Category(**data) for data in seed_data.CATEGORIES}
        session.add_all(categories.values())
        await session.flush()
        session.add_all(
            Product(
                name=item["name"],
                description=item["description"],
                price=item["price"],
                stock_quantity=item["stock_quantity"],
                image_url=seed_data.unsplash(item["image"]),
                is_active=True,
                category_id=categories[item["category"]].id,
            )
            for item in seed_data.PRODUCTS
        )
        await session.commit()


async def get_session():
    async with SessionLocal() as session:
        yield session


sessionInstance = Annotated[AsyncSession, Depends(get_session)]
