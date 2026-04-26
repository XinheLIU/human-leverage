from unittest.mock import PropertyMock, patch

import pytest
from httpx import ASGITransport, AsyncClient


@pytest.fixture(params=["asyncio"])
def anyio_backend():
    """Restrict anyio to asyncio only — trio is not installed in this env."""
    return "asyncio"


@pytest.fixture(autouse=True)
def tmp_db(tmp_path):
    """Point db/local.py at a fresh temp SQLite file for each test."""
    import app.db.local as local_mod

    db_file = tmp_path / "test.db"
    local_mod._DB_PATH = db_file
    local_mod.init_db()

    yield str(db_file)

    local_mod._DB_PATH = None


@pytest.fixture()
async def client(tmp_db):
    """FastAPI test client with Telegram disabled and SQLite in temp dir."""
    from app.config import Settings

    with patch.object(Settings, "telegram_enabled", new_callable=PropertyMock, return_value=False):
        from app.main import app
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
            yield c
