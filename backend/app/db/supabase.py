"""
Supabase client factory and Telegram identity bridge.

Two client modes:
  - Service role: bypasses RLS. Used by scheduler, admin operations, identity bridge.
  - User-scoped: carries a custom JWT (sub = user_id). RLS applies. Used for all
    user data reads/writes to ensure users can only access their own data.
"""

import logging
from datetime import datetime, timedelta, timezone
from functools import lru_cache

import jwt
from supabase import Client, create_client

from app.config import settings

logger = logging.getLogger(__name__)


@lru_cache(maxsize=1)
def get_service_client() -> Client:
    """Service role client — bypasses RLS. Do not use for user data reads."""
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


def _create_user_jwt(user_id: str) -> str:
    """
    Generate a short-lived JWT scoped to this user.
    Supabase uses auth.uid() = sub claim for RLS policy evaluation.
    """
    now = datetime.now(tz=timezone.utc)
    payload = {
        "sub": user_id,
        "role": "authenticated",
        "aud": "authenticated",
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(hours=1)).timestamp()),
    }
    return jwt.encode(payload, settings.supabase_jwt_secret, algorithm="HS256")


def get_user_client(user_id: str) -> Client:
    """
    Supabase client authenticated as a specific user.
    All queries through this client are subject to RLS policies.
    """
    token = _create_user_jwt(user_id)
    client = create_client(settings.supabase_url, settings.supabase_anon_key)
    client.postgrest.auth(token)
    return client


async def create_telegram_user(
    telegram_user_id: int,
    name: str | None = None,
) -> dict:
    """
    Identity bridge: provision a Supabase user from a Telegram identity.

    Steps:
    1. Check if profile already exists (idempotent — safe to call on /start re-runs)
    2. Create auth.users entry via Admin API with synthetic email
    3. Create profiles row
    4. Create empty user_model row

    Synthetic email format: {telegram_user_id}@tg.human-leverage.app
    This gives every Telegram user a stable Supabase identity without requiring
    email/password auth. The email is never used for login or notifications.
    """
    db = get_service_client()

    # ── Idempotency check ────────────────────────────────────────────────────
    existing = (
        db.table("profiles")
        .select("id, telegram_user_id, name")
        .eq("telegram_user_id", telegram_user_id)
        .maybe_single()
        .execute()
    )
    if existing.data:
        return existing.data

    # ── Create Supabase Auth user ─────────────────────────────────────────────
    synthetic_email = f"{telegram_user_id}@tg.human-leverage.app"
    auth_response = db.auth.admin.create_user(
        {
            "email": synthetic_email,
            "email_confirm": True,
            "user_metadata": {
                "telegram_user_id": telegram_user_id,
                "name": name,
                "source": "telegram",
            },
        }
    )
    user_id = auth_response.user.id
    logger.info("Created Supabase user %s for Telegram user %d", user_id, telegram_user_id)

    # ── Create profile ────────────────────────────────────────────────────────
    profile_result = (
        db.table("profiles")
        .insert(
            {
                "id": user_id,
                "telegram_user_id": telegram_user_id,
                "name": name,
            }
        )
        .execute()
    )

    # ── Create empty user_model ───────────────────────────────────────────────
    db.table("user_model").insert(
        {"user_id": user_id, "model_json": {}}
    ).execute()

    return profile_result.data[0]
