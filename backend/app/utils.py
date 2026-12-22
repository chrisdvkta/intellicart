from typing import Optional

from fastapi import Header, HTTPException


def _extract_bearer(authorization: Optional[str]) -> Optional[str]:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization[len("Bearer ") :].strip()
    return token or None


async def get_token_from_header(authorization: Optional[str] = Header(None)) -> str:
    token = _extract_bearer(authorization)
    if not token:
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    return token


async def get_optional_token(authorization: Optional[str] = Header(None)) -> Optional[str]:
    return _extract_bearer(authorization)
