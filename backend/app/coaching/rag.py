"""
RAG pipeline: embed → numpy cosine similarity → recency rerank → top-k.

The pipeline has two modes:
  - Daily nudge: recency-weighted (half_life=14 days) — prioritises recent reflections
  - Weekly review: no recency bias (half_life=365 days) — full historical context

Phase 1: brute-force cosine similarity over all embeddings in SQLite.
Sub-10ms at single-user scale (<10k reflections). No pgvector needed.
"""

import logging
from datetime import datetime, timezone

import numpy as np
from openai import AsyncOpenAI

from app.config import settings
from app.db.repositories.reflections import get_all_reflections_with_embeddings

logger = logging.getLogger(__name__)

_openai_client: AsyncOpenAI | None = None


def _get_openai_client() -> AsyncOpenAI:
    global _openai_client
    if _openai_client is None:
        _openai_client = AsyncOpenAI(api_key=settings.openai_api_key)
    return _openai_client


async def embed_text(text: str) -> list[float]:
    """Embed text using text-embedding-3-small (1536 dims)."""
    response = await _get_openai_client().embeddings.create(
        input=text,
        model="text-embedding-3-small",
    )
    return response.data[0].embedding


def _cosine_similarity(a: list[float], b: list[float]) -> float:
    va = np.array(a, dtype=np.float32)
    vb = np.array(b, dtype=np.float32)
    denom = np.linalg.norm(va) * np.linalg.norm(vb)
    if denom == 0:
        return 0.0
    return float(np.dot(va, vb) / denom)


def _recency_weight(created_at_str: str, half_life_days: float) -> float:
    """
    Exponential decay weight based on age.
    weight = exp(-days_ago * ln(2) / half_life_days)
    At half_life_days ago: weight = 0.5
    At 0 days ago: weight = 1.0
    """
    try:
        created_at = datetime.fromisoformat(created_at_str.replace("Z", "+00:00"))
        now = datetime.now(tz=timezone.utc)
        days_ago = max(0.0, (now - created_at).total_seconds() / 86400)
        return float(np.exp(-days_ago * np.log(2) / half_life_days))
    except Exception:
        return 0.5  # neutral weight on parse failure


async def retrieve_relevant_reflections(
    user_id: str,
    query: str,
    top_k: int = 5,
    candidate_pool: int = 20,
    half_life_days: float = 14.0,
) -> list[dict]:
    """
    Retrieve top-k most relevant reflections for a given query.

    Process:
    1. Embed the query
    2. Load all reflections with embeddings from SQLite
    3. Compute cosine similarity between query and each reflection
    4. Apply recency weighting: weighted_score = similarity * recency_weight
    5. Return top-k sorted by weighted_score

    Args:
        user_id: Local user UUID
        query: Text to embed and search for
        top_k: Number of results to return
        candidate_pool: Wider pool to fetch before reranking
        half_life_days: Recency decay. 14 = daily nudge. 365 = weekly review.
    """
    query_embedding = await embed_text(query)

    reflections = get_all_reflections_with_embeddings(user_id)
    if not reflections:
        return []

    # Score all reflections
    scored = []
    for r in reflections:
        emb = r.get("embedding")
        if not emb:
            continue
        similarity = _cosine_similarity(query_embedding, emb)
        rw = _recency_weight(r["created_at"], half_life_days)
        scored.append({
            "id": r["id"],
            "text": r["text"],
            "created_at": r["created_at"],
            "similarity": similarity,
            "weighted_score": similarity * rw,
        })

    scored.sort(key=lambda x: x["weighted_score"], reverse=True)
    return scored[:top_k]


async def retrieve_weekly_context(user_id: str, query: str) -> list[dict]:
    """Weekly review: broad temporal sweep with no recency bias."""
    return await retrieve_relevant_reflections(
        user_id=user_id,
        query=query,
        top_k=10,
        candidate_pool=50,
        half_life_days=365.0,
    )
