import uuid
from datetime import datetime, timezone

from app.db.local import get_conn, row_to_dict


def get_active_commitments(user_id: str) -> list[dict]:
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT id, text, deadline, defer_count FROM commitments WHERE user_id = ? AND status = 'active' ORDER BY created_at ASC",
            (user_id,),
        ).fetchall()
    return [row_to_dict(r) for r in rows]


def add_commitment(user_id: str, text: str, deadline: str | None = None) -> dict:
    commitment_id = str(uuid.uuid4())
    created_at = datetime.now(tz=timezone.utc).isoformat()
    with get_conn() as conn:
        conn.execute(
            "INSERT INTO commitments (id, user_id, text, deadline, created_at) VALUES (?, ?, ?, ?, ?)",
            (commitment_id, user_id, text, deadline, created_at),
        )
    return {"id": commitment_id, "user_id": user_id, "text": text, "deadline": deadline, "created_at": created_at}


def update_commitment_status(commitment_id: str, status: str) -> None:
    with get_conn() as conn:
        conn.execute(
            "UPDATE commitments SET status = ? WHERE id = ?",
            (status, commitment_id),
        )
