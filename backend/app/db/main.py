from typing import Annotated
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy import text
from sqlmodel import SQLModel, select
from app.auth.utils import generate_hash
from app.models.user import User
from app.config import Config
from app.models.category import Category
from app.models.product import Product

engine = create_async_engine(Config.DATABASE_URL, echo=False)
SessionLocal = sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)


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
    async with SessionLocal() as session:
        await session.execute(text("SELECT pg_advisory_xact_lock(20261222)"))
        products = await session.execute(select(Product).limit(1))
        categories = await session.execute(select(Category).limit(1))
        if products.scalar_one_or_none() or categories.scalar_one_or_none():
            return

        seeded_categories = [
            Category(name="Workspace", description="Thoughtful tools for focused work."),
            Category(name="Everyday Carry", description="Useful pieces for life on the move."),
            Category(name="Home & Living", description="Small comforts for your space."),
        ]
        session.add_all(seeded_categories)
        await session.flush()
        session.add_all(
            [
                Product(
                    name="Arc Desk Lamp",
                    description="A warm, adjustable lamp for focused work and quiet evenings.",
                    price=89.00,
                    stock_quantity=18,
                    image_url="https://placehold.co/800x600/e6e9e4/24352d.png?text=Arc+Desk+Lamp",
                    is_active=True,
                    category_id=seeded_categories[0].id,
                ),
                Product(
                    name="Field Notes Set",
                    description="Three soft-cover notebooks for sketches, plans, and passing ideas.",
                    price=24.00,
                    stock_quantity=42,
                    image_url="https://placehold.co/800x600/e9e3d8/433c32.png?text=Field+Notes+Set",
                    is_active=True,
                    category_id=seeded_categories[0].id,
                ),
                Product(
                    name="Everyday Canvas Tote",
                    description="A sturdy carryall with room for a laptop, a book, and the daily essentials.",
                    price=38.00,
                    stock_quantity=26,
                    image_url="https://placehold.co/800x600/e6dfd2/423d34.png?text=Canvas+Tote",
                    is_active=True,
                    category_id=seeded_categories[1].id,
                ),
                Product(
                    name="Travel Mug",
                    description="A double-wall steel mug that keeps coffee close at hand on busy days.",
                    price=32.00,
                    stock_quantity=31,
                    image_url="https://placehold.co/800x600/dde7e5/2d4541.png?text=Travel+Mug",
                    is_active=True,
                    category_id=seeded_categories[1].id,
                ),
                Product(
                    name="Grove Ceramic Planter",
                    description="A matte stoneware planter that brings a softer edge to a desk or shelf.",
                    price=46.00,
                    stock_quantity=14,
                    image_url="https://placehold.co/800x600/e4e4db/414538.png?text=Ceramic+Planter",
                    is_active=True,
                    category_id=seeded_categories[2].id,
                ),
                Product(
                    name="Soft Glow Table Light",
                    description="A compact ambient light with a gentle glow for bedside tables and reading nooks.",
                    price=74.00,
                    stock_quantity=12,
                    image_url="https://placehold.co/800x600/eee5d5/493d2e.png?text=Table+Light",
                    is_active=True,
                    category_id=seeded_categories[2].id,
                ),
            ]
        )
        await session.commit()


async def get_session():
    async with SessionLocal() as session:
        yield session


sessionInstance = Annotated[AsyncSession, Depends(get_session)]
