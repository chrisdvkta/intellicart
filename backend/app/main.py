from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.auth.routes import auth_router
from app.cart.routes import cart_router
from app.category.routes import category_router
from app.config import Config
from app.db.main import init_db
from app.order.routes import order_router
from app.payment.routes import payment_router
from app.products.routes import product_router
from app.recommendations.routes import recommendation_router


@asynccontextmanager
async def lifespan(_: FastAPI):
    await init_db()
    yield


app = FastAPI(title="IntelliCart API", version="1.0.0", lifespan=lifespan)


@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "service": "intellicart-api"}


v1_router = APIRouter(prefix="/v1")
v1_router.include_router(auth_router, prefix="/auth", tags=["Authentication"])
v1_router.include_router(product_router, tags=["Products"])
v1_router.include_router(cart_router, tags=["Carts"])
v1_router.include_router(payment_router, tags=["Payments"])
v1_router.include_router(category_router, tags=["Categories"])
v1_router.include_router(order_router, tags=["Orders"])
v1_router.include_router(recommendation_router, tags=["Recommendations"])
app.include_router(v1_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=Config.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
