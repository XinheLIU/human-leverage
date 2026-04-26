"""
APScheduler setup.

The scheduler runs two recurring jobs:
  - check_nudge_queue: every 60 seconds — fires morning nudges at user's configured time
  - check_weekly_review_queue: every 60 seconds — fires weekly reviews on the right day/time

Both jobs are wired into the FastAPI lifespan in app/main.py.
In Phase 1 (local-first), bot=None — jobs write to nudge_log table only.
In Phase 6 (Telegram enabled), pass the PTB bot instance to also send messages.
"""

from typing import Optional

from apscheduler.schedulers.asyncio import AsyncIOScheduler

from app.scheduler.jobs import check_nudge_queue, check_weekly_review_queue


def get_scheduler(bot: Optional[object] = None) -> AsyncIOScheduler:
    scheduler = AsyncIOScheduler()

    scheduler.add_job(
        check_nudge_queue,
        trigger="interval",
        seconds=60,
        kwargs={"bot": bot},
        id="nudge_queue",
        replace_existing=True,
        misfire_grace_time=30,
    )

    scheduler.add_job(
        check_weekly_review_queue,
        trigger="interval",
        seconds=60,
        kwargs={"bot": bot},
        id="weekly_review_queue",
        replace_existing=True,
        misfire_grace_time=30,
    )

    return scheduler
