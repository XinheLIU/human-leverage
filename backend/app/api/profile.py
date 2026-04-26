from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.db.local import LOCAL_USER_ID
from app.db.repositories.profiles import get_local_profile, update_coaching_preferences
from app.db.repositories.user_model import get_user_model, save_user_model

router = APIRouter(prefix="/api/profile", tags=["profile"])


class ProfileUpdate(BaseModel):
    name: str | None = None
    daily_plan_time: str | None = None
    weekly_review_day: str | None = None
    timezone: str | None = None


class OnboardingInput(BaseModel):
    name: str
    timezone: str
    daily_plan_time: str
    weekly_review_day: str
    annual_goals: list[str]  # Three Anchor Questions answers


@router.get("")
def get_profile():
    profile = get_local_profile()
    if profile is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.patch("")
def update_profile(body: ProfileUpdate):
    update_coaching_preferences(
        LOCAL_USER_ID,
        name=body.name,
        daily_plan_time=body.daily_plan_time,
        weekly_review_day=body.weekly_review_day,
        timezone=body.timezone,
    )
    return get_local_profile()


@router.post("/onboarding")
def complete_onboarding(body: OnboardingInput):
    """Complete first-run onboarding: save profile preferences + annual goals."""
    update_coaching_preferences(
        LOCAL_USER_ID,
        name=body.name.strip(),
        timezone=body.timezone,
        daily_plan_time=body.daily_plan_time,
        weekly_review_day=body.weekly_review_day,
    )

    # Merge annual goals into user model
    model = get_user_model(LOCAL_USER_ID)
    model["annual_goals"] = [g.strip() for g in body.annual_goals if g.strip()]
    save_user_model(LOCAL_USER_ID, model)

    return get_local_profile()
