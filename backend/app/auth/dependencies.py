from typing import Annotated, Optional

from fastapi import Depends, HTTPException
from starlette.status import HTTP_401_UNAUTHORIZED, HTTP_403_FORBIDDEN

from app.auth.service import AuthService
from app.auth.utils import decode_token
from app.db.main import sessionInstance
from app.models.user import User
from app.utils import get_optional_token, get_token_from_header

auth_service = AuthService()


async def _resolve_user(token: str, session) -> User:
    token_data = decode_token(token)
    email = (token_data.get("user") or {}).get("email")
    if not email:
        raise HTTPException(status_code=HTTP_401_UNAUTHORIZED, detail="Invalid token")
    user = await auth_service.get_user_by_email(email, session)
    if not user or user.status == 0:
        raise HTTPException(status_code=HTTP_401_UNAUTHORIZED, detail="User not found")
    return user


async def get_current_user(
    session: sessionInstance, token: str = Depends(get_token_from_header)
) -> User:
    """Resolve the user from the Authorization header Bearer token."""
    return await _resolve_user(token, session)


async def get_optional_user(
    session: sessionInstance, token: Optional[str] = Depends(get_optional_token)
) -> Optional[User]:
    """Like get_current_user, but anonymous requests resolve to None."""
    if not token:
        return None
    return await _resolve_user(token, session)


async def require_admin(user: User = Depends(get_current_user)) -> User:
    if not user.admin:
        raise HTTPException(status_code=HTTP_403_FORBIDDEN, detail="Admin access required")
    return user


current_user_data = Annotated[User, Depends(get_current_user)]
optional_user_data = Annotated[Optional[User], Depends(get_optional_user)]
admin_user_data = Annotated[User, Depends(require_admin)]
