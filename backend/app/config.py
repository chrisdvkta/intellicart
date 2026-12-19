from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field, field_validator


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
    ENVIRONMENT: str = "development"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @field_validator("SECRET_KEY")
    @classmethod
    def reject_example_secret(cls, value: str) -> str:
        if value.lower().startswith(("replace-", "change-me", "your-")):
            raise ValueError("SECRET_KEY must be replaced with a generated secret")
        return value


Config = Settings()
