import os

# Integration tests point the app at a real database; unit tests never connect.
_test_db = os.environ.get("TEST_DATABASE_URL")
os.environ["DATABASE_URL"] = _test_db or "postgresql+asyncpg://test:test@localhost/test"
os.environ.setdefault("SECRET_KEY", "test-only-secret-key-that-is-at-least-32-chars")
os.environ.setdefault("GOOGLE_CLIENT_ID", "test-client")
os.environ.setdefault("GOOGLE_CLIENT_SECRET", "test-secret")
os.environ.setdefault("GOOGLE_REDIRECT_URI", "http://localhost:8000/v1/auth/google/callback")
if _test_db:
    os.environ["ADMIN_EMAIL"] = "admin@example.com"
    os.environ["ADMIN_PASSWORD"] = "admin-password-long-enough"
