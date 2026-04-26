from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.coaching.rag import embed_text
from app.db.local import LOCAL_USER_ID
from app.db.repositories.reflections import get_recent_reflections, store_reflection

router = APIRouter(prefix="/api/reflections", tags=["reflections"])


class ReflectionCreate(BaseModel):
    text: str


@router.post("", status_code=201)
async def create_reflection(body: ReflectionCreate):
    if not body.text.strip():
        raise HTTPException(status_code=422, detail="text cannot be empty")
    try:
        embedding = await embed_text(body.text)
    except Exception:
        raise HTTPException(status_code=502, detail="Embedding failed — check OPENAI_API_KEY")
    return store_reflection(LOCAL_USER_ID, body.text.strip(), embedding)


@router.get("")
def list_reflections(limit: int = 50):
    return get_recent_reflections(LOCAL_USER_ID, limit=limit)
