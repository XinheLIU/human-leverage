"""
Utility bot commands: /status, /help.
"""

from telegram import Update
from telegram.ext import CommandHandler, ContextTypes

from app.db.repositories.commitments import get_active_commitments
from app.db.repositories.profiles import get_profile_by_telegram_id
from app.db.repositories.user_model import get_user_model


async def status(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    profile = get_profile_by_telegram_id(update.effective_user.id)
    if not profile:
        await update.message.reply_text("Not set up yet. Send /start to begin.")
        return

    user_id = profile["id"]
    commitments = get_active_commitments(user_id)
    model = get_user_model(user_id)

    goals_text = "\n".join(
        f"{i+1}. {g}" for i, g in enumerate(model.get("annual_goals", []))
    ) or "None set"

    commitments_text = "\n".join(
        f"• {c['text']}" for c in commitments
    ) or "None active"

    await update.message.reply_text(
        f"*Your annual goals:*\n{goals_text}\n\n"
        f"*Active commitments:*\n{commitments_text}\n\n"
        f"Nudge time: *{profile.get('daily_plan_time', '08:00')}*  |  "
        f"Review day: *{profile.get('weekly_review_day', 'Sunday')}*",
        parse_mode="Markdown",
    )


async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    await update.message.reply_text(
        "*Human-Leverage* — your ambient coaching system.\n\n"
        "Just send me a message any time to log a reflection, idea, or update.\n\n"
        "Commands:\n"
        "/start — (re)run onboarding\n"
        "/status — see your goals and active commitments\n"
        "/help — this message",
        parse_mode="Markdown",
    )


status_handler = CommandHandler("status", status)
help_handler = CommandHandler("help", help_command)
