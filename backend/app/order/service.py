from datetime import datetime
from typing import Iterable

from fastapi import HTTPException
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from app.models.cart import Cart, CartItem
from app.models.order import (
    Order,
    OrderCreate,
    OrderItem,
    OrderItemRead,
    OrderRead,
    OrderStatus,
)
from app.models.payment import Payment, PaymentMethod, PaymentStatus
from app.models.product import Product

SUPPORTED_PAYMENT_METHODS = {PaymentMethod.CASH_ON_DELIVERY, PaymentMethod.CARD}

# Forward-only fulfilment flow; cancellation is handled separately.
NEXT_STATUSES: dict[OrderStatus, set[OrderStatus]] = {
    OrderStatus.PENDING: {OrderStatus.CONFIRMED, OrderStatus.CANCELLED},
    OrderStatus.CONFIRMED: {OrderStatus.PROCESSING, OrderStatus.CANCELLED},
    OrderStatus.PROCESSING: {OrderStatus.SHIPPED, OrderStatus.CANCELLED},
    OrderStatus.SHIPPED: {OrderStatus.DELIVERED},
    OrderStatus.DELIVERED: set(),
    OrderStatus.CANCELLED: set(),
}
CUSTOMER_CANCELLABLE = {OrderStatus.PENDING, OrderStatus.CONFIRMED}


class OrderService:
    async def create_order_from_cart(
        self, session: AsyncSession, user_id: int, order_data: OrderCreate
    ) -> OrderRead:
        """Turn the user's cart into an order in a single transaction."""
        if order_data.payment_method not in SUPPORTED_PAYMENT_METHODS:
            raise HTTPException(status_code=400, detail="This payment method is not available yet")

        cart_result = await session.execute(select(Cart).where(Cart.user_id == user_id))
        cart = cart_result.scalars().first()
        if not cart:
            raise HTTPException(status_code=400, detail="Your cart is empty")

        items_result = await session.execute(select(CartItem).where(CartItem.cart_id == cart.id))
        cart_items = list(items_result.scalars().all())
        if not cart_items:
            raise HTTPException(status_code=400, detail="Your cart is empty")

        # Lock the product rows (in a stable order to avoid deadlocks) so two
        # concurrent checkouts can't both claim the last unit.
        product_ids = sorted({item.product_id for item in cart_items})
        products_result = await session.execute(
            select(Product).where(Product.id.in_(product_ids)).order_by(Product.id).with_for_update()
        )
        products = {product.id: product for product in products_result.scalars().all()}

        total_amount = 0.0
        for item in cart_items:
            product = products.get(item.product_id)
            if not product or not product.is_active:
                raise HTTPException(
                    status_code=400,
                    detail="An item in your cart is no longer available. Remove it to continue.",
                )
            if product.stock_quantity < item.quantity:
                raise HTTPException(
                    status_code=400,
                    detail=f"Only {product.stock_quantity} of {product.name} left in stock.",
                )
            # Charge the current price, not whatever it was when the item was added.
            total_amount += item.quantity * product.price

        order = Order(
            user_id=user_id,
            total_amount=round(total_amount, 2),
            shipping_address=order_data.shipping_address.strip(),
            payment_method=order_data.payment_method.value,
            status=OrderStatus.PENDING,
        )
        session.add(order)
        await session.flush()

        order_items = []
        for item in cart_items:
            product = products[item.product_id]
            product.stock_quantity -= item.quantity
            product.updated_at = datetime.now()
            order_item = OrderItem(
                order_id=order.id,
                product_id=product.id,
                quantity=item.quantity,
                price_at_time=product.price,
            )
            session.add(order_item)
            order_items.append(order_item)
            await session.delete(item)

        await session.commit()
        await session.refresh(order)
        return await self._to_read(order, session)

    async def _to_read(self, order: Order, session: AsyncSession) -> OrderRead:
        return (await self._to_read_many([order], session))[0]

    async def _to_read_many(self, orders: Iterable[Order], session: AsyncSession) -> list[OrderRead]:
        orders = list(orders)
        if not orders:
            return []
        result = await session.execute(
            select(OrderItem, Product.name, Product.image_url)
            .join(Product, OrderItem.product_id == Product.id, isouter=True)
            .where(OrderItem.order_id.in_([order.id for order in orders]))
            .order_by(OrderItem.id)
        )
        items_by_order: dict[int, list[OrderItemRead]] = {}
        for item, name, image_url in result.all():
            items_by_order.setdefault(item.order_id, []).append(
                OrderItemRead(
                    id=item.id,
                    product_id=item.product_id,
                    quantity=item.quantity,
                    price_at_time=item.price_at_time,
                    product_name=name,
                    image_url=image_url,
                )
            )
        return [
            OrderRead(**order.model_dump(), items=items_by_order.get(order.id, []))
            for order in orders
        ]

    async def get_user_orders(self, user_id: int, session: AsyncSession) -> list[OrderRead]:
        result = await session.execute(
            select(Order).where(Order.user_id == user_id).order_by(Order.created_at.desc())
        )
        return await self._to_read_many(result.scalars().all(), session)

    async def get_all_orders(self, session: AsyncSession) -> list[OrderRead]:
        result = await session.execute(select(Order).order_by(Order.created_at.desc()))
        return await self._to_read_many(result.scalars().all(), session)

    async def _get_owned_order(self, order_id: int, user_id: int, session: AsyncSession) -> Order:
        order = await session.get(Order, order_id)
        if not order or order.user_id != user_id:
            raise HTTPException(status_code=404, detail="Order not found")
        return order

    async def get_order_by_id(self, order_id: int, user_id: int, session: AsyncSession) -> OrderRead:
        order = await self._get_owned_order(order_id, user_id, session)
        return await self._to_read(order, session)

    async def _cancel(self, order: Order, session: AsyncSession) -> None:
        """Cancel an order and put its items back in stock."""
        payment_result = await session.execute(select(Payment).where(Payment.order_id == order.id))
        payment = payment_result.scalar_one_or_none()
        if payment and payment.status == PaymentStatus.SUCCEEDED:
            raise HTTPException(
                status_code=409, detail="This order has been paid. Refund the payment first."
            )

        items_result = await session.execute(select(OrderItem).where(OrderItem.order_id == order.id))
        order_items = items_result.scalars().all()
        product_ids = sorted({item.product_id for item in order_items})
        if product_ids:
            products_result = await session.execute(
                select(Product).where(Product.id.in_(product_ids)).order_by(Product.id).with_for_update()
            )
            products = {product.id: product for product in products_result.scalars().all()}
            for item in order_items:
                product = products.get(item.product_id)
                if product:
                    product.stock_quantity += item.quantity
                    product.updated_at = datetime.now()

        if payment and payment.status in {PaymentStatus.PENDING, PaymentStatus.PROCESSING}:
            payment.status = PaymentStatus.FAILED
            payment.failure_reason = "Order cancelled"
            payment.updated_at = datetime.now()

        order.status = OrderStatus.CANCELLED
        order.updated_at = datetime.now()

    async def update_order_status(
        self, order_id: int, new_status: OrderStatus, session: AsyncSession
    ) -> OrderRead:
        order = await session.get(Order, order_id, with_for_update=True)
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        if new_status == order.status:
            return await self._to_read(order, session)
        if new_status not in NEXT_STATUSES[order.status]:
            raise HTTPException(
                status_code=400,
                detail=f"Cannot move an order from {order.status.value} to {new_status.value}",
            )

        if new_status == OrderStatus.CANCELLED:
            await self._cancel(order, session)
        else:
            order.status = new_status
            order.updated_at = datetime.now()

        await session.commit()
        await session.refresh(order)
        return await self._to_read(order, session)

    async def cancel_order(self, order_id: int, user_id: int, session: AsyncSession) -> OrderRead:
        order = await self._get_owned_order(order_id, user_id, session)
        if order.status not in CUSTOMER_CANCELLABLE:
            raise HTTPException(
                status_code=400, detail=f"Orders that are {order.status.value} can't be cancelled"
            )
        await self._cancel(order, session)
        await session.commit()
        await session.refresh(order)
        return await self._to_read(order, session)
