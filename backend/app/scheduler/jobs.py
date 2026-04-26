"""
Scheduler jobs.

check_nudge_queue():
  Runs every 60s. For each active (non-blocked) user:
    - Convert their daily_plan_time + timezone to UTC
    - If now is within the 60s window AND no nudge sent today → generate + log
    - If Telegram bot is available, also send via Telegram
    - On Forbidden: mark bot_blocked=True, skip

check_weekly_review_queue():
  Runs every 60s. For each active user:
    - If today is their weekly_review_day AND time is 18:00 local → generate + log
    - If Telegram bot is available, also send via Telegram
"""

import logging
from datetime import datetime, timezone
from typing import Optional

import pytz

from app.coaching.daily_nudge import generate_daily_nudge
from app.coaching.weekly_review import generate_weekly_review
from app.db.repositories.nudge_log import log_nudge
from app.db.repositories.profiles import get_active_users, set_bot_blocked

logger = logging.getLogger(__name__)

# Track sent nudges to prevent double-sending within the same day
# Key: (user_id, date_str) — in-memory; clears on restart (acceptable at single-user scale)
_nudge_sent_today: set[tuple[str, str]] = set()
_review_sent_this_week: set[tuple[str, str]] = set()  # (user_id, iso_week)


def _local_now(tz_name: str) -> datetime:
    try:
        tz = pytz.timezone(tz_name)
    except pytz.exceptions.UnknownTimeZoneError:
        tz = pytz.utc
    return datetime.now(tz=tz)


def _is_within_window(local_now: datetime, target_time_str: str, window_seconds: int = 60) -> bool:
    """Check if current time is within window_seconds of target_time_str (HH:MM)."""
    try:
        h, m = map(int, target_time_str.split(":"))
    except (ValueError, AttributeError):
        return False
    target = local_now.replace(hour=h, minute=m, second=0, microsecond=0)
    diff = abs((local_now - target).total_seconds())
    return diff < window_seconds


async def check_nudge_queue(bot: Optional[object] = None) -> None:
    users = get_active_users()
    for user in users:
        user_id = user["id"]
        tz_name = user.get("timezone", "UTC")
        plan_time = user.get("daily_plan_time", "08:00")
        if isinstance(plan_time, str) and len(plan_time) > 5:
            plan_time = plan_time[:5]  # strip seconds if present

        local_now = _local_now(tz_name)
        date_str = local_now.strftime("%Y-%m-%d")
        cache_key = (user_id, date_str)

        if cache_key in _nudge_sent_today:
            continue

        if not _is_within_window(local_now, plan_time):
            continue

        try:
            nudge = await generate_daily_nudge(user_id)
            log_nudge(user_id, nudge, nudge_type="daily")
            _nudge_sent_today.add(cache_key)
            logger.info("Daily nudge generated for user %s", user_id)

            if bot is not None:
                from telegram.error import Forbidden
                tg_id = user.get("telegram_user_id")
                if tg_id:
                    try:
                        await bot.send_message(chat_id=tg_id, text=nudge, parse_mode="Markdown")
                    except Forbidden:
                        logger.warning("Bot blocked by user %s — marking bot_blocked", user_id)
                        set_bot_blocked(user_id, blocked=True)
        except Exception:
            logger.exception("Failed to generate nudge for user %s", user_id)


async def check_weekly_review_queue(bot: Optional[object] = None) -> None:
    users = get_active_users()
    for user in users:
        user_id = user["id"]
        tz_name = user.get("timezone", "UTC")
        review_day = user.get("weekly_review_day", "Sunday")

        local_now = _local_now(tz_name)
        day_name = local_now.strftime("%A")  # e.g. "Sunday"
        iso_week = local_now.strftime("%Y-W%W")
        cache_key = (user_id, iso_week)

        if cache_key in _review_sent_this_week:
            continue

        if day_name != review_day:
            continue

        if not _is_within_window(local_now, "18:00"):
            continue

        try:
            review = await generate_weekly_review(user_id)
            log_nudge(user_id, review, nudge_type="weekly")
            _review_sent_this_week.add(cache_key)
            logger.info("Weekly review generated for user %s", user_id)

            if bot is not None:
                from telegram.error import Forbidden
                tg_id = user.get("telegram_user_id")
                if tg_id:
                    try:
                        await bot.send_message(chat_id=tg_id, text=review, parse_mode="Markdown")
                    except Forbidden:
                        logger.warning("Bot blocked by user %s during weekly review — marking", user_id)
                        set_bot_blocked(user_id, blocked=True)
        except Exception:
            logger.exception("Failed to generate weekly review for user %s", user_id)
