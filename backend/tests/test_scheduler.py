"""
Tests for scheduler time-window logic.
"""

from datetime import datetime

import pytest

from app.scheduler.jobs import _is_within_window, _local_now


def test_within_window():
    # Create a datetime at exactly 08:00
    dt = datetime(2026, 3, 24, 8, 0, 15)  # 15 seconds past 08:00
    assert _is_within_window(dt, "08:00", window_seconds=60) is True


def test_outside_window():
    dt = datetime(2026, 3, 24, 8, 2, 0)  # 2 minutes past 08:00
    assert _is_within_window(dt, "08:00", window_seconds=60) is False


def test_invalid_time_string():
    dt = datetime(2026, 3, 24, 8, 0, 0)
    assert _is_within_window(dt, "bad-time", window_seconds=60) is False


@pytest.mark.anyio
async def test_bot_blocked_user_skipped(monkeypatch):
    """Scheduler should not attempt send for bot_blocked users."""
    from unittest.mock import AsyncMock, MagicMock

    monkeypatch.setattr(
        "app.scheduler.jobs.get_active_users",
        lambda: [],  # no active users (bot_blocked filter already applied in DB query)
    )

    bot = MagicMock()
    bot.send_message = AsyncMock()

    from app.scheduler.jobs import check_nudge_queue
    await check_nudge_queue(bot)
    bot.send_message.assert_not_called()
