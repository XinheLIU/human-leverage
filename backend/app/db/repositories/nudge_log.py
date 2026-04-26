import uuid
from datetime import datetime, timezone

from app.db.local import get_conn, row_to_dict


def log_nudge(user_id: str, message: str, nudge_type: str = "daily") -> None:
    nudge_id = str(uuid.uuid4())
    sent_at = datetime.now(tz=timezone.utc).isoformat()
    with get_conn() as conn:
        conn.execute(
            "INSERT INTO nudge_log (id, user_id, message, nudge_type, sent_at) VALUES (?, ?, ?, ?, ?)",
            (nudge_id, user_id, message, nudge_type, sent_at),
        )


def get_latest_nudge(user_id: str) -> dict | None:
    with get_conn() as conn:
        row = conn.execute(
            "SELECT id, message, nudge_type, sent_at FROM nudge_log WHERE user_id = ? ORDER BY sent_at DESC LIMIT 1",
            (user_id,),
        ).fetchone()
    return row_to_dict(row) if row else None
