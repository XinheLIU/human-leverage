import uuid
from datetime import datetime, timezone

from app.db.local import dump_embedding, get_conn, parse_embedding, row_to_dict


def store_reflection(user_id: str, text: str, embedding: list[float]) -> dict:
    """Store a reflection with its embedding."""
    reflection_id = str(uuid.uuid4())
    created_at = datetime.now(tz=timezone.utc).isoformat()
    with get_conn() as conn:
        conn.execute(
            "INSERT INTO reflections (id, user_id, text, embedding, created_at) VALUES (?, ?, ?, ?, ?)",
            (reflection_id, user_id, text, dump_embedding(embedding), created_at),
        )
    return {"id": reflection_id, "user_id": user_id, "text": text, "created_at": created_at}


def get_recent_reflections(user_id: str, limit: int = 50) -> list[dict]:
    """Get most recent reflections without embeddings."""
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT id, text, created_at FROM reflections WHERE user_id = ? ORDER BY created_at DESC LIMIT ?",
            (user_id, limit),
        ).fetchall()
    return [row_to_dict(r) for r in rows]


def get_all_reflections_with_embeddings(user_id: str) -> list[dict]:
    """Get all reflections including embeddings — used by local RAG."""
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT id, text, embedding, created_at FROM reflections WHERE user_id = ? AND embedding IS NOT NULL ORDER BY created_at DESC",
            (user_id,),
        ).fetchall()
    result = []
    for r in rows:
        d = row_to_dict(r)
        d["embedding"] = parse_embedding(d["embedding"])
        result.append(d)
    return result
