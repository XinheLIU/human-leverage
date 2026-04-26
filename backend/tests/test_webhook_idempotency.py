"""
Tests for Telegram webhook idempotency (Phase 6).

These tests require Telegram to be enabled and are skipped in Phase 1 local mode.

Verifies that:
1. A valid update is processed exactly once
2. A duplicate update_id is silently dropped with 200
3. Missing secret token returns 403
"""

import json
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

pytestmark = pytest.mark.skip(reason="Phase 6 — requires Telegram integration")


VALID_SECRET = "test-webhook-secret"
VALID_UPDATE = {
    "update_id": 123456789,
    "message": {
        "message_id": 1,
        "from": {"id": 1001, "is_bot": False, "first_name": "Test"},
        "chat": {"id": 1001, "type": "private"},
        "date": 1700000000,
        "text": "hello",
    },
}


@pytest.fixture(autouse=True)
def patch_settings(monkeypatch):
    monkeypatch.setenv("TELEGRAM_WEBHOOK_SECRET", VALID_SECRET)
    monkeypatch.setenv("SUPABASE_URL", "http://localhost:54321")
    monkeypatch.setenv("SUPABASE_ANON_KEY", "test")
    monkeypatch.setenv("SUPABASE_SERVICE_ROLE_KEY", "test")
    monkeypatch.setenv("SUPABASE_JWT_SECRET", "test-secret")
    monkeypatch.setenv("TELEGRAM_BOT_TOKEN", "123:test")
    monkeypatch.setenv("TELEGRAM_BOT_USERNAME", "TestBot")
    monkeypatch.setenv("ANTHROPIC_API_KEY", "test")
    monkeypatch.setenv("OPENAI_API_KEY", "test")


@pytest.mark.asyncio
async def test_missing_secret_returns_403(client):
    response = await client.post(
        "/webhook/telegram",
        content=json.dumps(VALID_UPDATE),
        headers={"Content-Type": "application/json"},
    )
    assert response.status_code == 403


@pytest.mark.asyncio
async def test_duplicate_update_returns_200_silently(client):
    """Duplicate update_id must return 200 without reprocessing."""
    from postgrest.exceptions import APIError

    with (
        patch("app.api.telegram.get_service_client") as mock_db,
        patch("app.api.telegram.Update"),
    ):
        # First call: insert succeeds
        mock_table = MagicMock()
        mock_db.return_value.table.return_value = mock_table
        mock_table.insert.return_value.execute.return_value = MagicMock()

        # PTB app mock
        ptb_mock = AsyncMock()
        client.app.state.ptb = ptb_mock

        r1 = await client.post(
            "/webhook/telegram",
            content=json.dumps(VALID_UPDATE),
            headers={
                "Content-Type": "application/json",
                "X-Telegram-Bot-Api-Secret-Token": VALID_SECRET,
            },
        )
        assert r1.status_code == 200

        # Second call: insert raises 23505 (unique violation)
        dup_error = APIError({"code": "23505", "message": "duplicate key"}, 409, {})
        mock_table.insert.return_value.execute.side_effect = dup_error

        r2 = await client.post(
            "/webhook/telegram",
            content=json.dumps(VALID_UPDATE),
            headers={
                "Content-Type": "application/json",
                "X-Telegram-Bot-Api-Secret-Token": VALID_SECRET,
            },
        )
        assert r2.status_code == 200
        # PTB process_update should NOT be called the second time
        assert ptb_mock.process_update.call_count == 1
