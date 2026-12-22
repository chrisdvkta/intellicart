from datetime import datetime
from typing import Optional
from sqlmodel import Column, Field, SQLModel
from sqlalchemy.dialects.postgresql import TIMESTAMP


class Product(SQLModel, table=True):
    __tablename__ = "products"
    id: int = Field(default=None, primary_key=True)
    name: str
    description: str
    price: float
    stock_quantity: int
    image_url: str
    is_active: bool
    category_id: Optional[int] = Field(default=None, foreign_key="categories.id")
    created_at: datetime = Field(
        default_factory=datetime.now, sa_column=Column(TIMESTAMP, default=datetime.now)
    )
    updated_at: datetime = Field(
        default_factory=datetime.now, sa_column=Column(TIMESTAMP, default=datetime.now)
    )

    def __repr__(self):
        return f"<Product {self.name}>"


class ProductCreate(SQLModel):
    name: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1)
    price: float = Field(gt=0)
    stock_quantity: int = Field(ge=0)
    category_id: Optional[int] = None
    image_url: str = Field(min_length=1, max_length=2048)
    is_active: bool = True
