"""
Weekly review generation.

Builds a review from:
  1. All reflections from this week
  2. "This Time Last Week" section if ≥7 days of data
  3. "This Time Last Month" section if ≥28 days of data (degrades gracefully)
  4. Prompt → Claude Sonnet → review text

Also triggers weekly UserModel regeneration.
"""

import logging
from datetime import datetime, timedelta, timezone

from app.coaching.llm import call_llm
from app.coaching.prompts import (
    THIS_TIME_LAST_MONTH_SECTION,
    THIS_TIME_LAST_WEEK_SECTION,
    USER_MODEL_REGEN_PROMPT,
    WEEKLY_REVIEW_PROMPT,
)
from app.coaching.user_model import apply_weekly_regeneration
from app.db.repositories.reflections import get_recent_reflections
from app.db.repositories.user_model import get_user_model

logger = logging.getLogger(__name__)


def _format_reflections(reflections: list[dict]) -> str:
    if not reflections:
        return "(none)"
    return "\n".join(f"[{r['created_at'][:10]}] {r['text']}" for r in reflections)


def _filter_reflections_in_range(
    reflections: list[dict],
    start: datetime,
    end: datetime,
) -> list[dict]:
    result = []
    for r in reflections:
        ts = datetime.fromisoformat(r["created_at"].replace("Z", "+00:00"))
        if start <= ts <= end:
            result.append(r)
    return result


async def generate_weekly_review(user_id: str) -> str:
    now = datetime.now(tz=timezone.utc)
    week_start = now - timedelta(days=7)
    last_week_start = now - timedelta(days=14)
    last_month_start = now - timedelta(days=35)
    last_month_end = now - timedelta(days=28)

    all_reflections = get_recent_reflections(user_id, limit=200)

    week_reflections = _filter_reflections_in_range(all_reflections, week_start, now)
    last_week_reflections = _filter_reflections_in_range(all_reflections, last_week_start, week_start)
    last_month_reflections = _filter_reflections_in_range(all_reflections, last_month_start, last_month_end)

    model = get_user_model(user_id)

    # Build "This Time Last..." section (degrades gracefully)
    if last_month_reflections:
        this_time_last_section = THIS_TIME_LAST_MONTH_SECTION.format(
            last_month_reflections=_format_reflections(last_month_reflections)
        )
    elif last_week_reflections:
        this_time_last_section = THIS_TIME_LAST_WEEK_SECTION.format(
            last_week_reflections=_format_reflections(last_week_reflections)
        )
    else:
        this_time_last_section = ""

    from app.db.repositories.commitments import get_active_commitments
    commitments = get_active_commitments(user_id)
    commitments_text = "\n".join(f"- {c['text']}" for c in commitments) or "(none)"

    review_prompt = WEEKLY_REVIEW_PROMPT.format(
        identity=model.get("identity", ""),
        annual_goals="\n".join(f"- {g}" for g in model.get("annual_goals", [])) or "(none)",
        week_start=week_start.strftime("%b %d"),
        week_end=now.strftime("%b %d"),
        week_reflections=_format_reflections(week_reflections),
        active_commitments=commitments_text,
        this_time_last_section=this_time_last_section,
    )

    review_text = await call_llm(review_prompt, max_tokens=600)

    # Trigger weekly UserModel regeneration (async, non-blocking for the review message)
    await _regenerate_user_model(user_id, model, week_reflections)

    return review_text


async def _regenerate_user_model(
    user_id: str,
    current_model: dict,
    week_reflections: list[dict],
) -> None:
    """Full weekly UserModel regeneration. Validates before persisting."""
    import json

    regen_prompt = USER_MODEL_REGEN_PROMPT.format(
        current_model_json=json.dumps(current_model, default=str),
        week_reflections=_format_reflections(week_reflections),
    )

    regen_json = await call_llm(
        regen_prompt,
        max_tokens=800,
        fallback="{}",  # empty JSON — will be caught by sanity check
    )

    success = apply_weekly_regeneration(user_id, regen_json)
    if not success:
        logger.warning("Weekly UserModel regeneration rejected for user %s — keeping existing", user_id)
