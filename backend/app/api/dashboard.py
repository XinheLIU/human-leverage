from fastapi import APIRouter

from app.db.local import LOCAL_USER_ID
from app.db.repositories.goals import get_dashboard_stats

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/stats")
def stats():
    return get_dashboard_stats(LOCAL_USER_ID)
