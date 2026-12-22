from datetime import datetime
from enum import Enum
from typing import List

from sqlmodel import Field, SQLModel

from app.models.payment import PaymentMethod


class OrderStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    PROCESSING = "processing"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"


class Order(SQLModel, table=True):
    __tablename__ = "orders"
    id: int = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="users.id")
    total_amount: float
    status: OrderStatus = Field(default=OrderStatus.PENDING)
    shipping_address: str
    payment_method: str
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)


class OrderItem(SQLModel, table=True):
    __tablename__ = "order_items"
    id: int = Field(default=None, primary_key=True)
    order_id: int = Field(foreign_key="orders.id")
    product_id: int = Field(foreign_key="products.id")
    quantity: int = Field(gt=0)
    price_at_time: float
    created_at: datetime = Field(default_factory=datetime.now)


class OrderCreate(SQLModel):
    shipping_address: str = Field(min_length=5, max_length=500)
    payment_method: PaymentMethod = PaymentMethod.CASH_ON_DELIVERY


class OrderItemRead(SQLModel):
    id: int
    product_id: int
    quantity: int
    price_at_time: float
    product_name: str | None = None
    image_url: str | None = None


class OrderRead(SQLModel):
    """An order together with its line items."""

    id: int
    user_id: int
    total_amount: float
    status: OrderStatus
    shipping_address: str
    payment_method: str
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemRead] = []
