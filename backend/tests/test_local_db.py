"""
Tests for Phase 1 local SQLite backend.

Covers:
  1. SQLite init is idempotent
  2. Store reflection + embedding
  3. RAG with zero reflections returns empty list
  4. RAG cosine similarity ranking is semantically correct
  5. Scheduler writes to nudge_log (no Telegram send)
  6. Claude API failure returns fallback nudge
  7. API endpoint integration: reflections + nudges + profile
"""

import json
from datetime import datetime, timedelta, timezone
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

pytestmark = pytest.mark.anyio

from app.db.local import LOCAL_USER_ID, init_db, get_conn
from app.db.repositories.reflections import (
    get_all_reflections_with_embeddings,
    get_recent_reflections,
    store_reflection,
)
from app.db.repositories.nudge_log import get_latest_nudge, log_nudge


# ── 1. SQLite init is idempotent ──────────────────────────────────────────────

def test_init_db_idempotent(tmp_db):
    """Calling init_db twice must not raise or create duplicate rows."""
    init_db()  # second call (first was in conftest)
    init_db()  # third call — still fine

    with get_conn() as conn:
        count = conn.execute(
            "SELECT COUNT(*) FROM profiles WHERE id = ?", (LOCAL_USER_ID,)
        ).fetchone()[0]
    assert count == 1  # exactly one seeded profile


# ── 2. Store reflection + embedding ──────────────────────────────────────────

def test_store_reflection_with_embedding(tmp_db):
    embedding = [0.1, 0.2, 0.3]
    result = store_reflection(LOCAL_USER_ID, "I focused on deep work today", embedding)

    assert result["id"]
    assert result["user_id"] == LOCAL_USER_ID
    assert result["text"] == "I focused on deep work today"

    rows = get_recent_reflections(LOCAL_USER_ID)
    assert len(rows) == 1
    assert rows[0]["text"] == "I focused on deep work today"

    rows_with_emb = get_all_reflections_with_embeddings(LOCAL_USER_ID)
    assert rows_with_emb[0]["embedding"] == embedding


# ── 3. RAG with zero reflections ──────────────────────────────────────────────

async def test_rag_zero_reflections(tmp_db):
    from app.coaching.rag import retrieve_relevant_reflections

    fake_embedding = [0.0] * 1536

    with patch("app.coaching.rag.embed_text", AsyncMock(return_value=fake_embedding)):
        results = await retrieve_relevant_reflections(LOCAL_USER_ID, "anything")

    assert results == []


# ── 4. RAG cosine similarity ranking ─────────────────────────────────────────

async def test_rag_cosine_similarity_ranking(tmp_db):
    """A reflection whose embedding is close to the query should rank first."""
    from app.coaching.rag import retrieve_relevant_reflections

    # query_embedding points in direction [1, 0, 0, ...]
    query_emb = [1.0] + [0.0] * 1535

    # "relevant": embedding close to query direction
    relevant_emb = [1.0] + [0.0] * 1535
    # "irrelevant": embedding orthogonal to query
    irrelevant_emb = [0.0, 1.0] + [0.0] * 1534

    # Both stored with the same timestamp (no recency bias between them)
    ts = datetime.now(tz=timezone.utc).isoformat()
    store_reflection(LOCAL_USER_ID, "I worked on the important project", relevant_emb)
    store_reflection(LOCAL_USER_ID, "I ate breakfast", irrelevant_emb)

    with patch("app.coaching.rag.embed_text", AsyncMock(return_value=query_emb)):
        results = await retrieve_relevant_reflections(
            LOCAL_USER_ID, "project", top_k=2, half_life_days=365.0
        )

    assert len(results) == 2
    assert results[0]["text"] == "I worked on the important project"
    assert results[1]["text"] == "I ate breakfast"


# ── 5. Scheduler writes nudge_log ─────────────────────────────────────────────

async def test_scheduler_writes_nudge_log(tmp_db):
    """check_nudge_queue writes to nudge_log; no bot send when bot=None."""
    from app.scheduler.jobs import check_nudge_queue, _nudge_sent_today
    from app.db.local import LOCAL_USER_ID

    _nudge_sent_today.clear()

    # Fake time window: make _is_within_window always True
    # Fake generate_daily_nudge to avoid real API call
    with patch("app.scheduler.jobs._is_within_window", return_value=True), \
         patch("app.scheduler.jobs.generate_daily_nudge", AsyncMock(return_value="Morning nudge text")):
        await check_nudge_queue(bot=None)

    nudge = get_latest_nudge(LOCAL_USER_ID)
    assert nudge is not None
    assert nudge["message"] == "Morning nudge text"
    assert nudge["nudge_type"] == "daily"


# ── 6. Claude API failure → fallback nudge ───────────────────────────────────

async def test_claude_api_failure_returns_fallback(tmp_db):
    """LLM errors should return FALLBACK_NUDGE, not raise."""
    import anthropic
    from app.coaching.llm import call_claude
    from app.coaching.prompts import FALLBACK_NUDGE

    with patch("app.coaching.llm._get_client") as mock_get_client:
        mock_client = MagicMock()
        mock_client.messages.create = AsyncMock(
            side_effect=anthropic.APIError("API down", request=MagicMock(), body=None)
        )
        mock_get_client.return_value = mock_client

        result = await call_claude("some prompt")

    assert result == FALLBACK_NUDGE


# ── 7. API endpoint integration tests ────────────────────────────────────────

async def test_api_get_profile(client):
    resp = await client.get("/api/profile")
    assert resp.status_code == 200
    data = resp.json()
    assert data["id"] == LOCAL_USER_ID
    assert data["name"] == "You"


async def test_api_patch_profile(client):
    resp = await client.patch("/api/profile", json={"daily_plan_time": "09:30", "weekly_review_day": "Saturday"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["daily_plan_time"] == "09:30"
    assert data["weekly_review_day"] == "Saturday"


async def test_api_create_and_list_reflections(client):
    fake_emb = [0.1] * 1536
    with patch("app.api.reflections.embed_text", AsyncMock(return_value=fake_emb)):
        resp = await client.post("/api/reflections", json={"text": "Had a productive session"})
    assert resp.status_code == 201
    data = resp.json()
    assert data["text"] == "Had a productive session"

    resp2 = await client.get("/api/reflections")
    assert resp2.status_code == 200
    assert len(resp2.json()) == 1


async def test_api_nudges_latest_empty(client):
    resp = await client.get("/api/nudges/latest")
    assert resp.status_code == 200
    assert resp.json() == {}


async def test_api_nudges_latest_after_log(client):
    log_nudge(LOCAL_USER_ID, "Your nudge for today", nudge_type="daily")
    resp = await client.get("/api/nudges/latest")
    assert resp.status_code == 200
    data = resp.json()
    assert data["message"] == "Your nudge for today"
