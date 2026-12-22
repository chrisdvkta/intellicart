from datetime import datetime, timedelta, timezone

import jwt
from fastapi import HTTPException
from passlib.context import CryptContext
from starlette.status import HTTP_401_UNAUTHORIZED

from app.config import Config

ALGORITHM = "HS256"
# Matches the lifetime of the frontend's session cookie.
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24
passwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__rounds=12)


def generate_hash(passwd: str) -> str:
    return passwd_context.hash(passwd)


def verify_hash(hashed: str | None, passwd: str) -> bool:
    # Accounts created through OAuth have no password and can't use credential login.
    if not hashed:
        return False
    try:
        return passwd_context.verify(passwd, hashed)
    except ValueError:
        return False


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, Config.SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=HTTP_401_UNAUTHORIZED, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=HTTP_401_UNAUTHORIZED, detail="Invalid token")


def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, Config.SECRET_KEY, algorithm=ALGORITHM)
