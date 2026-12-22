from datetime import datetime

from fastapi import HTTPException
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from app.models.cart import Cart, CartItem
from app.models.product import Product


def _insufficient_stock(available: int, requested: int) -> HTTPException:
    return HTTPException(
        status_code=400,
        detail=f"Only {available} left in stock (requested {requested}).",
    )


class CartService:
    async def get_or_create_cart(self, user_id: int, session: AsyncSession) -> Cart:
        result = await session.execute(select(Cart).where(Cart.user_id == user_id))
        cart = result.scalars().first()
        if cart:
            return cart

        cart = Cart(user_id=user_id)
        session.add(cart)
        await session.commit()
        await session.refresh(cart)
        return cart

    async def _get_available_product(self, product_id: int, session: AsyncSession) -> Product:
        product = await session.get(Product, product_id)
        if not product or not product.is_active:
            raise HTTPException(status_code=404, detail="Product not found or unavailable")
        return product

    async def _get_owned_item(
        self, cart_item_id: int, user_id: int, session: AsyncSession
    ) -> CartItem:
        result = await session.execute(
            select(CartItem)
            .join(Cart, CartItem.cart_id == Cart.id)
            .where(CartItem.id == cart_item_id, Cart.user_id == user_id)
        )
        item = result.scalar_one_or_none()
        if not item:
            # Same response whether the item is missing or someone else's.
            raise HTTPException(status_code=404, detail="Cart item not found")
        return item

    async def add_item_to_cart(
        self, user_id: int, product_id: int, quantity: int, session: AsyncSession
    ) -> CartItem:
        cart = await self.get_or_create_cart(user_id, session)
        product = await self._get_available_product(product_id, session)

        result = await session.execute(
            select(CartItem).where(CartItem.cart_id == cart.id, CartItem.product_id == product_id)
        )
        item = result.scalar_one_or_none()
        new_quantity = (item.quantity if item else 0) + quantity
        if new_quantity > product.stock_quantity:
            raise _insufficient_stock(product.stock_quantity, new_quantity)

        if item:
            item.quantity = new_quantity
            item.price_at_time = product.price
            item.updated_at = datetime.now()
        else:
            item = CartItem(
                cart_id=cart.id,
                product_id=product_id,
                quantity=quantity,
                price_at_time=product.price,
            )
        session.add(item)
        await session.commit()
        await session.refresh(item)
        return item

    async def get_cart_summary(self, user_id: int, session: AsyncSession) -> dict:
        """Return the cart with each line's product and totals at current prices."""
        cart = await self.get_or_create_cart(user_id, session)
        result = await session.execute(
            select(CartItem, Product)
            .join(Product, CartItem.product_id == Product.id)
            .where(CartItem.cart_id == cart.id)
            .order_by(CartItem.created_at)
        )

        items = []
        total = 0.0
        for item, product in result.all():
            line_total = round(item.quantity * product.price, 2)
            total += line_total
            items.append(
                {
                    **item.model_dump(),
                    "unit_price": product.price,
                    "line_total": line_total,
                    "product": {
                        "id": product.id,
                        "name": product.name,
                        "image_url": product.image_url,
                        "price": product.price,
                        "stock_quantity": product.stock_quantity,
                        "is_active": product.is_active,
                    },
                }
            )

        return {
            "cart": cart,
            "items": items,
            "total": round(total, 2),
            "item_count": sum(item["quantity"] for item in items),
        }

    async def update_item_quantity(
        self, cart_item_id: int, quantity: int, user_id: int, session: AsyncSession
    ):
        item = await self._get_owned_item(cart_item_id, user_id, session)

        if quantity == 0:
            await session.delete(item)
            await session.commit()
            return {"message": "Item removed from cart"}

        product = await self._get_available_product(item.product_id, session)
        if quantity > product.stock_quantity:
            raise _insufficient_stock(product.stock_quantity, quantity)

        item.quantity = quantity
        item.updated_at = datetime.now()
        session.add(item)
        await session.commit()
        await session.refresh(item)
        return item

    async def remove_item_from_cart(
        self, cart_item_id: int, user_id: int, session: AsyncSession
    ) -> dict:
        item = await self._get_owned_item(cart_item_id, user_id, session)
        await session.delete(item)
        await session.commit()
        return {"message": "Item removed from cart"}
