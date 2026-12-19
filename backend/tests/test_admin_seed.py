import pytest
from pydantic import ValidationError

from app.config import Settings
from app.db import main as db


def test_settings_reject_short_secret_key():
    with pytest.raises(ValidationError):
        Settings(
            DATABASE_URL="postgresql+asyncpg://test:test@localhost/test",
            SECRET_KEY="short-secret",
        )


@pytest.mark.asyncio
async def test_admin_seed_is_skipped_without_explicit_credentials(monkeypatch):
    monkeypatch.setattr(db.Config, "ADMIN_EMAIL", None)
    monkeypatch.setattr(db.Config, "ADMIN_PASSWORD", None)

    await db.seed_admin()
