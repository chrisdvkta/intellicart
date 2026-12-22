from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    GOOGLE_REDIRECT_URI: str = "http://localhost:8000/v1/auth/google/callback"
    SECRET_KEY: str = Field(min_length=32)
    STRIPE_SECRET_KEY: str | None = None
    STRIPE_WEBHOOK_SECRET: str | None = None
    ADMIN_EMAIL: str | None = None
    ADMIN_PASSWORD: str | None = Field(default=None, min_length=16)
    ADMIN_NAME: str = "Admin User"
    CORS_ORIGINS: str = "http://localhost:3000"
    # Where OAuth flows send the browser afterwards; defaults to the first CORS origin.
    FRONTEND_URL: str | None = None
    ENVIRONMENT: str = "development"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @field_validator("SECRET_KEY")
    @classmethod
    def reject_example_secret(cls, value: str) -> str:
        if value.lower().startswith(("replace-", "change-me", "your-")):
            raise ValueError("SECRET_KEY must be replaced with a generated secret")
        return value

    @field_validator("DATABASE_URL")
    @classmethod
    def use_async_driver(cls, value: str) -> str:
        # Hosted Postgres providers (Neon, Render, Vercel) hand out plain
        # postgres:// URLs; the app needs the asyncpg dialect.
        for prefix in ("postgres://", "postgresql://"):
            if value.startswith(prefix):
                value = "postgresql+asyncpg://" + value[len(prefix) :]
                break
        # asyncpg understands `ssl`, not libpq's `sslmode`/`channel_binding`.
        parts = urlsplit(value)
        query = []
        for key, val in parse_qsl(parts.query):
            if key == "sslmode":
                query.append(("ssl", val))
            elif key != "channel_binding":
                query.append((key, val))
        return urlunsplit(parts._replace(query=urlencode(query)))

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def frontend_url(self) -> str:
        url = self.FRONTEND_URL or (self.cors_origins[0] if self.cors_origins else "")
        return url.rstrip("/")

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT.lower() == "production"


Config = Settings()
