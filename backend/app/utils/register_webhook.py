"""
Register the Telegram webhook.
Run: uv run python -m app.utils.register_webhook

Requires WEBHOOK_BASE_URL and TELEGRAM_BOT_TOKEN in .env.
"""

import asyncio

from telegram import Bot

from app.config import settings


async def register():
    bot = Bot(token=settings.telegram_bot_token)
    webhook_url = f"{settings.webhook_base_url.rstrip('/')}/webhook/telegram"
    await bot.set_webhook(
        url=webhook_url,
        secret_token=settings.telegram_webhook_secret,
        allowed_updates=["message", "callback_query"],
    )
    info = await bot.get_webhook_info()
    print(f"Webhook registered: {info.url}")
    print(f"Pending updates: {info.pending_update_count}")


if __name__ == "__main__":
    asyncio.run(register())
