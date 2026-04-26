import logging

from fastapi import APIRouter, HTTPException, Request
from postgrest.exceptions import APIError
from telegram import Update

from app.config import settings
from app.db.supabase import get_service_client

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/webhook/telegram")
async def telegram_webhook(request: Request):
    """
    Receive Telegram updates via webhook.

    Processing order:
    1. Validate secret token header (rejects spoofed requests)
    2. Idempotency check — insert update_id into telegram_processed_updates
       If already exists (23505 unique violation), drop silently with 200
    3. Pass to PTB dispatcher for handler routing

    Always returns 200 on valid requests. Returning non-200 causes Telegram
    to retry with the same update_id — the idempotency table handles that case.
    """
    # ── Auth ────────────────────────────────────────────────────────────────
    secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token")
    if secret != settings.telegram_webhook_secret:
        raise HTTPException(status_code=403, detail="Invalid webhook secret")

    body = await request.json()
    update_id = body.get("update_id")
    if update_id is None:
        raise HTTPException(status_code=400, detail="Missing update_id")

    # ── Idempotency (P0) ─────────────────────────────────────────────────────
    db = get_service_client()
    try:
        db.table("telegram_processed_updates").insert({"update_id": update_id}).execute()
    except APIError as e:
        if e.code == "23505":
            # Unique violation — already processed. Return 200 silently.
            logger.debug("Duplicate update_id %s — dropping", update_id)
            return {"ok": True}
        raise

    # ── Dispatch to PTB ──────────────────────────────────────────────────────
    ptb = request.app.state.ptb
    update = Update.de_json(body, ptb.bot)
    await ptb.process_update(update)

    return {"ok": True}
