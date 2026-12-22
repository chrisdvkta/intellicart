import logging
import secrets
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, Cookie, HTTPException
from fastapi.responses import JSONResponse, RedirectResponse

from app.auth.dependencies import current_user_data
from app.auth.schemas import LoginRequest, RegisterRequest
from app.auth.service import AuthService
from app.auth.utils import ACCESS_TOKEN_EXPIRE_MINUTES
from app.config import Config
from app.db.main import sessionInstance

logger = logging.getLogger(__name__)

auth_router = APIRouter()
auth_service = AuthService()

# The frontend reads the session from this cookie (see frontend/lib/session.ts).
SESSION_COOKIE = "ic_token"
OAUTH_STATE_COOKIE = "ic_oauth_state"

cookie_options = {
    "httponly": True,
    "secure": Config.is_production,
    "samesite": "lax",
    "path": "/",
}


def _google_configured() -> bool:
    return bool(Config.GOOGLE_CLIENT_ID and Config.GOOGLE_CLIENT_SECRET)


@auth_router.get("/google")
def login_via_google():
    if not _google_configured():
        raise HTTPException(status_code=503, detail="Google sign-in is not configured")

    state = secrets.token_urlsafe(32)
    query = urlencode(
        {
            "client_id": Config.GOOGLE_CLIENT_ID,
            "redirect_uri": Config.GOOGLE_REDIRECT_URI,
            "scope": "openid email profile",
            "response_type": "code",
            "include_granted_scopes": "true",
            "access_type": "online",
            "state": state,
        }
    )
    response = RedirectResponse(f"https://accounts.google.com/o/oauth2/v2/auth?{query}")
    response.set_cookie(OAUTH_STATE_COOKIE, state, max_age=600, **cookie_options)
    return response


@auth_router.get("/google/callback")
async def auth_via_google(
    code: str,
    state: str,
    session: sessionInstance,
    expected_state: str | None = Cookie(default=None, alias=OAUTH_STATE_COOKIE),
):
    if not expected_state or not secrets.compare_digest(state, expected_state):
        raise HTTPException(status_code=400, detail="Invalid OAuth state")

    try:
        token = await auth_service.google_callback_handler(code, session)
    except (httpx.HTTPError, KeyError, ValueError):
        logger.warning("Google sign-in failed", exc_info=True)
        return RedirectResponse(f"{Config.frontend_url}/auth/login?error=google")

    response = RedirectResponse(Config.frontend_url or "/")
    response.delete_cookie(OAUTH_STATE_COOKIE, path="/")
    response.set_cookie(
        SESSION_COOKIE, token, max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60, **cookie_options
    )
    return response


@auth_router.post("/register", status_code=201)
async def register(body: RegisterRequest, session: sessionInstance):
    try:
        await auth_service.manual_register(str(body.email), body.password, body.name, session)
    except ValueError as exc:
        return JSONResponse(status_code=409, content={"error": str(exc)})
    return {"message": "Registered successfully"}


@auth_router.post("/login")
async def login(body: LoginRequest, session: sessionInstance):
    token = await auth_service.login(str(body.email), body.password, session)
    if not token:
        return JSONResponse(status_code=401, content={"error": "Invalid email or password"})

    response = JSONResponse(
        content={"message": "Login successful", "access_token": token, "token_type": "bearer"}
    )
    response.set_cookie(
        key="access_token",
        value=token,
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        **cookie_options,
    )
    return response


@auth_router.get("/me")
async def get_profile(user: current_user_data):
    return {"email": user.email, "name": user.name, "admin": user.admin, "image": user.image}
