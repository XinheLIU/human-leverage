import json
import logging
from datetime import datetime, timezone

from app.db.local import get_conn

logger = logging.getLogger(__name__)


def get_user_model(user_id: str) -> dict:
    """Returns the model_json dict. Empty dict if not found."""
    with get_conn() as conn:
        row = conn.execute(
            "SELECT model_json FROM user_model WHERE user_id = ?", (user_id,)
        ).fetchone()
    if row is None:
        return {}
    raw = row["model_json"]
    return json.loads(raw) if isinstance(raw, str) else raw


def save_user_model(user_id: str, model_json: dict) -> None:
    last_updated = datetime.now(tz=timezone.utc).isoformat()
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO user_model (user_id, model_json, last_updated)
            VALUES (?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET
                model_json = excluded.model_json,
                last_updated = excluded.last_updated
            """,
            (user_id, json.dumps(model_json), last_updated),
        )
