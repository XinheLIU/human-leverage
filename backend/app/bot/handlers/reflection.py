"""
Free-text message handler — stores reflections and appends to UserModel.

Any text message not caught by a ConversationHandler or command handler
is treated as a reflection. The handler:
  1. Looks up the Supabase profile for this Telegram user
  2. Embeds the text
  3. Stores in reflections table
  4. Appends commitments/taste_signals to UserModel (append-only, never overwrites)
  5. Acknowledges with a brief "Logged."

On Telegram Forbidden error (user blocked bot):
  Sets profiles.bot_blocked = True and stops.
"""

import logging

from telegram import Update
from telegram.error import Forbidden
from telegram.ext import ContextTypes, MessageHandler, filters

from app.coaching.rag import embed_text
from app.coaching.user_model import append_to_user_model
from app.db.repositories.profiles import get_profile_by_telegram_id, set_bot_blocked
from app.db.repositories.reflections import store_reflection

logger = logging.getLogger(__name__)


async def handle_reflection(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    tg_user = update.effective_user
    text = update.message.text

    profile = get_profile_by_telegram_id(tg_user.id)
    if not profile:
        await update.message.reply_text(
            "Please start with /start to set up your coaching."
        )
        return

    user_id = profile["id"]

    try:
        # Embed and store
        embedding = await embed_text(text)
        store_reflection(user_id, text, embedding)

        # Append-only update to UserModel (no full regeneration during the week)
        await append_to_user_model(user_id, text)

        await update.message.reply_text("Logged.", quote=True)

    except Forbidden:
        logger.warning("Bot blocked by user %s (telegram_id=%d)", user_id, tg_user.id)
        set_bot_blocked(user_id, blocked=True)
    except Exception:
        logger.exception("Error handling reflection for user %s", user_id)
        await update.message.reply_text(
            "Something went wrong storing that. Please try again."
        )


reflection_handler = MessageHandler(
    filters.TEXT & ~filters.COMMAND,
    handle_reflection,
)
