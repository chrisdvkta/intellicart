from fastapi import APIRouter, Body

from app.auth.dependencies import admin_user_data, current_user_data
from app.db.main import sessionInstance
from app.models.order import OrderCreate, OrderRead, OrderStatus
from app.order.service import OrderService

order_router = APIRouter()
order_service = OrderService()


@order_router.post("/orders/from-cart", status_code=201, response_model=OrderRead)
async def create_order_from_cart(
    order_data: OrderCreate, session: sessionInstance, user: current_user_data
):
    """Convert the signed-in user's cart into an order."""
    return await order_service.create_order_from_cart(
        session=session, user_id=user.id, order_data=order_data
    )


@order_router.get("/orders", response_model=list[OrderRead])
async def get_user_orders(session: sessionInstance, user: current_user_data):
    return await order_service.get_user_orders(user_id=user.id, session=session)


@order_router.get("/orders/all", response_model=list[OrderRead])
async def get_all_orders(session: sessionInstance, _: admin_user_data):
    return await order_service.get_all_orders(session=session)


@order_router.get("/orders/{order_id}", response_model=OrderRead)
async def get_order_details(order_id: int, session: sessionInstance, user: current_user_data):
    return await order_service.get_order_by_id(order_id=order_id, user_id=user.id, session=session)


@order_router.patch("/orders/{order_id}/status", response_model=OrderRead)
async def update_order_status(
    order_id: int,
    session: sessionInstance,
    _: admin_user_data,
    new_status: OrderStatus = Body(..., embed=True),
):
    return await order_service.update_order_status(
        order_id=order_id, new_status=new_status, session=session
    )


@order_router.post("/orders/{order_id}/cancel", response_model=OrderRead)
async def cancel_order(order_id: int, session: sessionInstance, user: current_user_data):
    return await order_service.cancel_order(order_id=order_id, user_id=user.id, session=session)
