from fastapi import APIRouter, HTTPException

from app.coaching.daily_nudge import generate_daily_nudge
from app.coaching.weekly_review import generate_weekly_review
from app.db.local import LOCAL_USER_ID
from app.db.repositories.nudge_log import get_latest_nudge, log_nudge

router = APIRouter(prefix="/api/nudges", tags=["nudges"])


@router.get("/latest")
def get_latest():
    nudge = get_latest_nudge(LOCAL_USER_ID)
    return nudge or {}


@router.post("/trigger")
async def trigger_nudge(nudge_type: str = "daily"):
    """Manually trigger a nudge or weekly review. For Phase 1 local dogfooding."""
    try:
        if nudge_type == "weekly":
            message = await generate_weekly_review(LOCAL_USER_ID)
        else:
            message = await generate_daily_nudge(LOCAL_USER_ID)
        log_nudge(LOCAL_USER_ID, message, nudge_type=nudge_type)
        return {"ok": True, "nudge_type": nudge_type, "message": message}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
