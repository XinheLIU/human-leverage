"""
UserModel Pydantic schema + update logic.

Lifecycle:
  - Seeded during onboarding (/start) with identity + annual_goals
  - Append-only during the week: each reflection appends to commitments/taste_signals
  - Full weekly regeneration every Sunday via LLM
    (validated with is_valid_regeneration() before persisting)
"""

import logging
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ValidationError

from app.db.repositories.user_model import get_user_model, save_user_model

logger = logging.getLogger(__name__)


class CommitmentSnapshot(BaseModel):
    text: str
    deadline: str | None = None  # ISO date string
    status: Literal["active", "completed", "deferred", "dropped"] = "active"


class UserModel(BaseModel):
    identity: str = ""
    annual_goals: list[str] = []
    active_commitments: list[CommitmentSnapshot] = []
    taste_signals: list[str] = []
    coaching_context: str = ""
    last_weekly_regeneration: datetime | None = None


def is_valid_regeneration(current: UserModel, regenerated: UserModel) -> bool:
    """
    Semantic sanity check before persisting a weekly regeneration.

    Rejects regenerations where the LLM returned a structurally valid but
    semantically empty model (all arrays empty) while the current model has data.
    This prevents Pydantic-valid-but-blank LLM output from silently erasing the
    user's accumulated coaching history.

    Returns True if the regeneration is safe to persist.
    """
    current_has_data = any([
        current.annual_goals,
        current.active_commitments,
        current.taste_signals,
    ])
    regen_all_empty = not any([
        regenerated.annual_goals,
        regenerated.active_commitments,
        regenerated.taste_signals,
    ])
    if current_has_data and regen_all_empty:
        logger.warning(
            "UserModel regeneration rejected: all arrays empty while current model has data"
        )
        return False
    return True


async def append_to_user_model(user_id: str, reflection_text: str) -> None:
    """
    Append-only update after each reflection.
    Uses LLM to extract commitments and taste signals from the reflection,
    then appends them to the existing model without overwriting any fields.
    """
    from app.coaching.llm import call_llm
    from app.coaching.prompts import REFLECTION_EXTRACT_PROMPT
    import json

    current_raw = get_user_model(user_id)

    try:
        current = UserModel.model_validate(current_raw)
    except ValidationError:
        logger.warning("Could not parse current user model for user %s — using empty", user_id)
        current = UserModel()

    # Ask LLM to extract structured data from reflection
    prompt = REFLECTION_EXTRACT_PROMPT.format(
        reflection=reflection_text,
        existing_commitments="\n".join(c.text for c in current.active_commitments),
        existing_taste_signals="\n".join(current.taste_signals),
    )

    try:
        response = await call_llm(prompt, max_tokens=300)
        extracted = json.loads(response)
    except Exception:
        logger.debug("Extraction failed for reflection — skipping UserModel update")
        return

    # Append (never overwrite)
    new_commitments = extracted.get("new_commitments", [])
    new_taste_signals = extracted.get("new_taste_signals", [])

    for c in new_commitments:
        if isinstance(c, str):
            current.active_commitments.append(CommitmentSnapshot(text=c))
        elif isinstance(c, dict):
            current.active_commitments.append(CommitmentSnapshot(**c))

    for ts in new_taste_signals:
        if ts and ts not in current.taste_signals:
            current.taste_signals.append(ts)

    save_user_model(user_id, current.model_dump())


def apply_weekly_regeneration(user_id: str, regen_json: str) -> bool:
    """
    Attempt to apply a full weekly regeneration from LLM JSON output.
    Returns True if persisted, False if rejected (invalid or empty).
    """
    current_raw = get_user_model(user_id)
    try:
        current = UserModel.model_validate(current_raw)
    except ValidationError:
        current = UserModel()

    try:
        regenerated = UserModel.model_validate_json(regen_json)
    except ValidationError as e:
        logger.warning("UserModel regen failed Pydantic validation for user %s: %s", user_id, e)
        return False

    if not is_valid_regeneration(current, regenerated):
        return False

    regenerated.last_weekly_regeneration = datetime.utcnow()
    save_user_model(user_id, regenerated.model_dump())
    logger.info("UserModel weekly regeneration persisted for user %s", user_id)
    return True
