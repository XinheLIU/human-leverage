"""
Daily nudge generation.

Builds context from:
  1. UserModel (identity, goals, active commitments)
  2. Top-5 relevant reflections (recency-weighted, half_life=14 days)
  3. Prompt → LLM (provider set by LLM_PROVIDER env var) → nudge text
"""

import logging

from app.coaching.llm import call_llm
from app.coaching.prompts import DAILY_NUDGE_PROMPT
from app.coaching.rag import retrieve_relevant_reflections
from app.db.repositories.commitments import get_active_commitments
from app.db.repositories.user_model import get_user_model

logger = logging.getLogger(__name__)


async def generate_daily_nudge(user_id: str) -> str:
    model = get_user_model(user_id)
    commitments = get_active_commitments(user_id)

    reflections = await retrieve_relevant_reflections(
        user_id=user_id,
        query="what should I focus on today given my goals and recent thinking",
        top_k=5,
        half_life_days=14.0,
    )

    annual_goals_text = "\n".join(
        f"- {g}" for g in model.get("annual_goals", [])
    ) or "(none set)"

    commitments_text = "\n".join(
        f"- {c['text']}" + (f" (deferred {c['defer_count']}×)" if c.get("defer_count") else "")
        for c in commitments
    ) or "(none active)"

    reflections_text = "\n".join(
        f"[{r['created_at'][:10]}] {r['text']}"
        for r in reflections
    ) or "(no reflections yet)"

    prompt = DAILY_NUDGE_PROMPT.format(
        identity=model.get("identity", ""),
        annual_goals=annual_goals_text,
        active_commitments=commitments_text,
        recent_reflections=reflections_text,
    )

    return await call_llm(prompt, max_tokens=400)
