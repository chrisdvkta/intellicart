import httpx
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from app.auth.utils import create_access_token, generate_hash, verify_hash
from app.config import Config
from app.models.user import ProviderEnum, User

GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo"


def issue_token(user: User) -> str:
    return create_access_token({"user": {"email": user.email, "admin": user.admin}})


class AuthService:
    async def get_user_by_email(self, email: str, session: AsyncSession) -> User | None:
        result = await session.execute(select(User).where(User.email == email.lower()))
        return result.scalar_one_or_none()

    async def google_callback_handler(self, code: str, session: AsyncSession) -> str:
        """Exchange an OAuth code for the Google profile and return an app token."""
        async with httpx.AsyncClient(timeout=10) as client:
            token_response = await client.post(
                GOOGLE_TOKEN_URL,
                data={
                    "code": code,
                    "client_id": Config.GOOGLE_CLIENT_ID,
                    "client_secret": Config.GOOGLE_CLIENT_SECRET,
                    "redirect_uri": Config.GOOGLE_REDIRECT_URI,
                    "grant_type": "authorization_code",
                },
            )
            token_response.raise_for_status()
            google_access_token = token_response.json()["access_token"]

            userinfo_response = await client.get(
                GOOGLE_USERINFO_URL,
                headers={"Authorization": f"Bearer {google_access_token}"},
            )
            userinfo_response.raise_for_status()
            userinfo = userinfo_response.json()

        if not userinfo.get("email_verified"):
            raise ValueError("Google account email is not verified")

        email = userinfo["email"].lower()
        user = await self.get_user_by_email(email, session)
        if not user:
            user = User(
                email=email,
                name=userinfo.get("name") or email.split("@")[0],
                image=userinfo.get("picture"),
                provider=ProviderEnum.GOOGLE,
            )
            session.add(user)
            await session.commit()
            await session.refresh(user)
        return issue_token(user)

    async def manual_register(
        self, email: str, password: str, name: str, session: AsyncSession
    ) -> User:
        if await self.get_user_by_email(email, session):
            raise ValueError("An account with this email already exists")

        user = User(
            email=email.lower(),
            password=generate_hash(password),
            name=name.strip(),
            admin=False,
        )
        session.add(user)
        await session.commit()
        await session.refresh(user)
        return user

    async def login(self, email: str, password: str, session: AsyncSession) -> str | None:
        user = await self.get_user_by_email(email, session)
        if not user or user.status == 0 or not verify_hash(user.password, password):
            return None
        return issue_token(user)
