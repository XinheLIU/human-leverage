import json
import logging

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.db.local import LOCAL_USER_ID
from app.db.repositories.goals import add_goal, get_goals, update_goal

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/goals", tags=["goals"])


class GoalCreate(BaseModel):
    domain: str
    horizon: str
    text: str
    progress: float = 0
    target_val: float | None = None
    current_val: float | None = None
    unit: str | None = None
    note: str | None = None
    sort_order: int = 0
    priority: int = 2


class GoalPatch(BaseModel):
    text: str | None = None
    progress: float | None = None
    target_val: float | None = None
    current_val: float | None = None
    unit: str | None = None
    note: str | None = None
    status: str | None = None
    priority: int | None = None


class GoalParseRequest(BaseModel):
    message: str


class ParsedItem(BaseModel):
    """A single parsed goal item from the LLM preview — not yet saved."""
    action: str           # "create" | "update"
    goal_id: str | None = None
    domain: str | None = None
    horizon: str | None = None
    new_text: str
    note: str | None = None
    priority: int = 2
    progress: float | None = None
    current_val: float | None = None
    target_val: float | None = None
    unit: str | None = None


class GoalConfirmRequest(BaseModel):
    items: list[ParsedItem]


@router.get("")
def list_goals():
    return get_goals(LOCAL_USER_ID)


@router.post("", status_code=201)
def create_goal(body: GoalCreate):
    return add_goal(
        user_id=LOCAL_USER_ID,
        domain=body.domain,
        horizon=body.horizon,
        text=body.text,
        progress=body.progress,
        target_val=body.target_val,
        current_val=body.current_val,
        unit=body.unit,
        note=body.note,
        sort_order=body.sort_order,
        priority=body.priority,
    )


@router.patch("/{goal_id}")
def patch_goal(goal_id: str, body: GoalPatch):
    updated = update_goal(
        goal_id=goal_id,
        user_id=LOCAL_USER_ID,
        **{k: v for k, v in body.model_dump().items() if v is not None},
    )
    if updated is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    return updated


def _call_llm_parse(message: str) -> list[dict]:
    """Shared helper: call LLM, return parsed item list (does not save)."""
    import asyncio
    from app.coaching.llm import call_llm
    from app.coaching.prompts import GOAL_PARSE_PROMPT

    existing = get_goals(LOCAL_USER_ID)
    goals_slim = [
        {"id": g["id"], "domain": g["domain"], "horizon": g["horizon"], "text": g["text"]}
        for g in existing
    ]
    prompt = GOAL_PARSE_PROMPT.format(
        message=message.strip(),
        goals_json=json.dumps(goals_slim, ensure_ascii=False, indent=2),
    )
    return existing, goals_slim, prompt


async def _run_llm_parse(message: str):
    from app.coaching.llm import call_llm
    from app.coaching.prompts import GOAL_PARSE_PROMPT

    existing = get_goals(LOCAL_USER_ID)
    goals_slim = [
        {"id": g["id"], "domain": g["domain"], "horizon": g["horizon"], "text": g["text"]}
        for g in existing
    ]
    prompt = GOAL_PARSE_PROMPT.format(
        message=message.strip(),
        goals_json=json.dumps(goals_slim, ensure_ascii=False, indent=2),
    )

    raw = await call_llm(prompt, max_tokens=1500)
    if raw.startswith("Good morning"):
        logger.error("Goal parse LLM returned fallback nudge — likely API error")
        raise HTTPException(status_code=503, detail="LLM unavailable")

    clean = raw.strip()
    if clean.startswith("```"):
        clean = "\n".join(clean.split("\n")[1:])
    if clean.endswith("```"):
        clean = "\n".join(clean.split("\n")[:-1])

    try:
        items = json.loads(clean.strip())
    except json.JSONDecodeError:
        logger.warning("Goal parse LLM returned invalid JSON: %s", raw[:200])
        raise HTTPException(status_code=422, detail="LLM returned unparseable response")

    if not isinstance(items, list):
        raise HTTPException(status_code=422, detail="LLM returned unexpected structure")

    return existing, items


VALID_DOMAINS = {"work", "family", "financial", "learning"}
VALID_HORIZONS = {"year", "month", "week"}


@router.post("/parse/preview")
async def preview_goals(body: GoalParseRequest):
    """Parse NL and return AI-suggested goal items WITH priorities — does NOT save anything."""
    existing, items = await _run_llm_parse(body.message)
    valid_ids = {g["id"] for g in existing}

    preview = []
    for item in items:
        action = item.get("action", "create")
        text = (item.get("new_text") or "").strip()
        if not text:
            continue

        priority = int(item.get("priority") or 2)
        priority = max(1, min(3, priority))

        if action == "update":
            goal_id = item.get("goal_id")
            if not goal_id or goal_id not in valid_ids:
                continue
            existing_goal = next(g for g in existing if g["id"] == goal_id)
            preview.append({
                "action": "update",
                "goal_id": goal_id,
                "domain": existing_goal["domain"],
                "horizon": existing_goal["horizon"],
                "new_text": text,
                "note": item.get("note"),
                "priority": priority,
                "progress": item.get("progress"),
                "current_val": item.get("current_val"),
                "target_val": item.get("target_val"),
                "unit": item.get("unit"),
            })
        else:
            domain = (item.get("domain") or "").lower()
            horizon = (item.get("horizon") or "").lower()
            if domain not in VALID_DOMAINS or horizon not in VALID_HORIZONS:
                continue
            preview.append({
                "action": "create",
                "goal_id": None,
                "domain": domain,
                "horizon": horizon,
                "new_text": text,
                "note": item.get("note"),
                "priority": priority,
                "progress": None,
                "current_val": None,
                "target_val": None,
                "unit": None,
            })

    return {"items": preview}


@router.post("/parse/confirm")
def confirm_goals(body: GoalConfirmRequest):
    """Save the user-confirmed (and possibly edited) items from a preview."""
    existing = get_goals(LOCAL_USER_ID)
    valid_ids = {g["id"] for g in existing}

    saved = []
    for item in body.items:
        action = item.action
        text = (item.new_text or "").strip()
        priority = max(1, min(3, item.priority))

        if action == "create":
            domain = (item.domain or "").lower()
            horizon = (item.horizon or "").lower()
            if not text or domain not in VALID_DOMAINS or horizon not in VALID_HORIZONS:
                continue
            result = add_goal(
                user_id=LOCAL_USER_ID,
                domain=domain,
                horizon=horizon,
                text=text,
                note=item.note,
                priority=priority,
            )
            saved.append(result)

        elif action == "update":
            goal_id = item.goal_id
            if not goal_id or goal_id not in valid_ids:
                continue
            patch = {"priority": priority}
            if text:
                patch["text"] = text
            if item.note is not None:
                patch["note"] = item.note
            if item.progress is not None:
                patch["progress"] = float(item.progress)
            if item.current_val is not None:
                patch["current_val"] = float(item.current_val)
            if item.target_val is not None:
                patch["target_val"] = float(item.target_val)
            if item.unit is not None:
                patch["unit"] = item.unit
            result = update_goal(goal_id=goal_id, user_id=LOCAL_USER_ID, **patch)
            if result:
                saved.append(result)

    return {"saved": saved}
