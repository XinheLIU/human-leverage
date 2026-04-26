from telegram.ext import Application, MessageHandler, filters

from app.bot.handlers.commands import help_handler, status_handler
from app.bot.handlers.reflection import reflection_handler
from app.bot.handlers.start import onboarding_handler
from app.config import settings

_ptb_app: Application | None = None


async def get_ptb_app() -> Application:
    """Return the singleton PTB Application, building it on first call."""
    global _ptb_app
    if _ptb_app is None:
        _ptb_app = (
            Application.builder()
            .token(settings.telegram_bot_token)
            .build()
        )
        # Register handlers in priority order
        _ptb_app.add_handler(onboarding_handler)   # /start ConversationHandler
        _ptb_app.add_handler(status_handler)        # /status
        _ptb_app.add_handler(help_handler)          # /help
        _ptb_app.add_handler(reflection_handler)    # free-text catch-all (lowest priority)
    return _ptb_app
