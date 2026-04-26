"""
Onboarding ConversationHandler.

States:
  IDENTITY     → user describes who they are and what they're becoming
  ANNUAL_GOALS → user lists their three most important annual goals
  CHECKIN_TIME → user sets their daily coaching nudge time (HH:MM)
  REVIEW_DAY   → user sets their weekly review day

On completion, persists:
  - profiles.daily_plan_time
  - profiles.weekly_review_day
  - user_model.model_json (identity + annual_goals seeded)
"""

import logging
from datetime import datetime

from telegram import Update
from telegram.ext import (
    CommandHandler,
    ContextTypes,
    ConversationHandler,
    MessageHandler,
    filters,
)

from app.coaching.user_model import UserModel
from app.db.repositories.profiles import update_coaching_preferences
from app.db.repositories.user_model import save_user_model
from app.db.supabase import create_telegram_user

logger = logging.getLogger(__name__)

IDENTITY, ANNUAL_GOALS, CHECKIN_TIME, REVIEW_DAY = range(4)

VALID_DAYS = [
    "Monday", "Tuesday", "Wednesday", "Thursday",
    "Friday", "Saturday", "Sunday",
]


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    user = update.effective_user
    profile = await create_telegram_user(user.id, user.full_name)
    context.user_data["profile_id"] = profile["id"]

    await update.message.reply_text(
        "Welcome to Human-Leverage — your ambient coaching system.\n\n"
        "I'll check in every morning, remember everything, and push you to act on what matters.\n\n"
        "First: *What do you do, and what are you trying to become?*",
        parse_mode="Markdown",
    )
    return IDENTITY


async def receive_identity(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    context.user_data["identity"] = update.message.text
    await update.message.reply_text(
        "Good. Now your *three most important goals for this year* — "
        "the ones that, if you hit them, make this year a success.\n\n"
        "Send all three in one message (numbered list or one per line).",
        parse_mode="Markdown",
    )
    return ANNUAL_GOALS


async def receive_goals(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    context.user_data["annual_goals_raw"] = update.message.text
    await update.message.reply_text(
        "What time should I send your morning coaching nudge?\n\n"
        "Reply in *HH:MM* format (24-hour, your local time). Example: `08:00`",
        parse_mode="Markdown",
    )
    return CHECKIN_TIME


async def receive_checkin_time(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    text = update.message.text.strip()
    try:
        datetime.strptime(text, "%H:%M")
    except ValueError:
        await update.message.reply_text(
            "Please use HH:MM format, e.g. `08:00`", parse_mode="Markdown"
        )
        return CHECKIN_TIME

    context.user_data["checkin_time"] = text
    await update.message.reply_text(
        "Which day should I run your weekly review?\n\n"
        "Reply with the day name (Monday–Sunday). Default: *Sunday*",
        parse_mode="Markdown",
    )
    return REVIEW_DAY


async def receive_review_day(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    day = update.message.text.strip().capitalize()
    if day not in VALID_DAYS:
        await update.message.reply_text(
            "Please reply with a day name, e.g. *Sunday*", parse_mode="Markdown"
        )
        return REVIEW_DAY

    profile_id = context.user_data["profile_id"]
    identity = context.user_data["identity"]
    annual_goals_raw = context.user_data["annual_goals_raw"]
    checkin_time = context.user_data["checkin_time"]

    # Persist coaching preferences
    update_coaching_preferences(
        user_id=profile_id,
        daily_plan_time=checkin_time,
        weekly_review_day=day,
    )

    # Seed initial UserModel
    goals = _parse_goals(annual_goals_raw)
    model = UserModel(identity=identity, annual_goals=goals)
    save_user_model(profile_id, model.model_dump())

    await update.message.reply_text(
        f"You're set up.\n\n"
        f"Morning nudge: *{checkin_time}* daily\n"
        f"Weekly review: *{day}*\n\n"
        "Any time you want to think out loud, just send me a message. "
        "I'm tracking patterns and will surface what matters.",
        parse_mode="Markdown",
    )
    logger.info("Onboarding complete for profile %s", profile_id)
    return ConversationHandler.END


def _parse_goals(raw: str) -> list[str]:
    """Extract up to three goals from a numbered list or newline-separated text."""
    lines = [
        line.strip().lstrip("0123456789.-) ").strip()
        for line in raw.split("\n")
        if line.strip()
    ]
    return [g for g in lines if g][:3]


onboarding_handler = ConversationHandler(
    entry_points=[CommandHandler("start", start)],
    states={
        IDENTITY: [MessageHandler(filters.TEXT & ~filters.COMMAND, receive_identity)],
        ANNUAL_GOALS: [MessageHandler(filters.TEXT & ~filters.COMMAND, receive_goals)],
        CHECKIN_TIME: [MessageHandler(filters.TEXT & ~filters.COMMAND, receive_checkin_time)],
        REVIEW_DAY: [MessageHandler(filters.TEXT & ~filters.COMMAND, receive_review_day)],
    },
    fallbacks=[CommandHandler("start", start)],
    # persistent=False: in-memory state acceptable at Phase 1 scale (10 users).
    # Phase 6: add PicklePersistence or DB-backed BasePersistence.
    persistent=False,
)
