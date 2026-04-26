from app.db.local import LOCAL_USER_ID, get_conn, row_to_dict


def get_local_profile() -> dict | None:
    """Get the single local user profile."""
    with get_conn() as conn:
        row = conn.execute(
            "SELECT * FROM profiles WHERE id = ?", (LOCAL_USER_ID,)
        ).fetchone()
    return row_to_dict(row) if row else None


def get_profile_by_telegram_id(_telegram_user_id: int) -> dict | None:
    """Phase 1 local-first fallback: always return the local profile."""
    return get_local_profile()


def set_bot_blocked(user_id: str, blocked: bool) -> None:
    with get_conn() as conn:
        conn.execute(
            "UPDATE profiles SET bot_blocked = ? WHERE id = ?",
            (1 if blocked else 0, user_id),
        )


def update_coaching_preferences(
    user_id: str,
    name: str | None = None,
    daily_plan_time: str | None = None,
    weekly_review_day: str | None = None,
    timezone: str | None = None,
) -> None:
    fields = []
    values = []
    if name is not None:
        fields.append("name = ?")
        values.append(name)
    if daily_plan_time is not None:
        fields.append("daily_plan_time = ?")
        values.append(daily_plan_time)
    if weekly_review_day is not None:
        fields.append("weekly_review_day = ?")
        values.append(weekly_review_day)
    if timezone is not None:
        fields.append("timezone = ?")
        values.append(timezone)
    if not fields:
        return
    values.append(user_id)
    with get_conn() as conn:
        conn.execute(
            f"UPDATE profiles SET {', '.join(fields)} WHERE id = ?", values
        )


def get_active_users() -> list[dict]:
    """Return all profiles where bot is not blocked (local: just the one user)."""
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT id, timezone, daily_plan_time, weekly_review_day FROM profiles WHERE bot_blocked = 0"
        ).fetchall()
    return [row_to_dict(r) for r in rows]
