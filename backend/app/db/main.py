from typing import Annotated
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlmodel import SQLModel, select
from app.auth.utils import generate_hash
from app.models.user import User
from app.config import Config

engine = create_async_engine(Config.DATABASE_URL, echo=False)
SessionLocal = sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)
    await seed_admin()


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


async def get_session():
    async with SessionLocal() as session:
        yield session


sessionInstance = Annotated[AsyncSession, Depends(get_session)]
