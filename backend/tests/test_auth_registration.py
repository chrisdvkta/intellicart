import pytest

from app.auth.service import AuthService
from app.models.user import User


class FakeSession:
    def __init__(self):
        self.added = None
        self.committed = False

    def add(self, value):
        self.added = value

    async def commit(self):
        self.committed = True

    async def refresh(self, value):
        pass


@pytest.mark.asyncio
async def test_public_registration_always_creates_non_admin(monkeypatch):
    service = AuthService()
    session = FakeSession()

    async def no_existing_user(email, session):
        return None

    monkeypatch.setattr(service, "get_user_by_email", no_existing_user)

    user = await service.manual_register(
        "new-user@example.com", "a-secure-password", "New User", session
    )

    assert isinstance(user, User)
    assert user.admin is False
