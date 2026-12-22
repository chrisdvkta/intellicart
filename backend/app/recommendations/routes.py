from fastapi import APIRouter, Query

from app.auth.dependencies import current_user_data
from app.db.main import sessionInstance
from app.recommendations.service import RecommendationService

recommendation_router = APIRouter()
recommendation_service = RecommendationService()


@recommendation_router.get("/recommendations")
async def get_recommendation(
    seed_product_id: int, session: sessionInstance, limit: int = Query(default=8, ge=1, le=24)
):
    return await recommendation_service.recommend_by_product(
        seed_product_id=seed_product_id, session=session, limit=limit
    )


@recommendation_router.get("/recommendations/cart")
async def get_cart_recommendations(
    user: current_user_data, session: sessionInstance, limit: int = Query(default=8, ge=1, le=24)
):
    return await recommendation_service.recommend_from_latest_cart(
        user_id=user.id, session=session, limit=limit
    )
