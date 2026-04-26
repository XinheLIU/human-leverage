from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import health
from app.api.dashboard import router as dashboard_router
from app.api.goals import router as goals_router
from app.api.nudges import router as nudges_router
from app.api.profile import router as profile_router
from app.api.reflections import router as reflections_router
from app.config import settings
from app.db.local import init_db
from app.scheduler.runner import get_scheduler


@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Startup ────────────────────────────────────────────────────────────
    init_db()

    if settings.telegram_enabled:
        from app.api import telegram
        from app.bot.application import get_ptb_app

        ptb = await get_ptb_app()
        await ptb.initialize()
        await ptb.start()
        scheduler = get_scheduler(ptb.bot)
        app.state.ptb = ptb
    else:
        scheduler = get_scheduler(bot=None)

    scheduler.start()
    app.state.scheduler = scheduler

    yield

    # ── Shutdown ───────────────────────────────────────────────────────────
    scheduler.shutdown(wait=False)
    if settings.telegram_enabled:
        await app.state.ptb.stop()
        await app.state.ptb.shutdown()


app = FastAPI(
    title="Human-Leverage Backend",
    version="0.1.0",
    lifespan=lifespan,
)

DEV_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://127.0.0.1:3002",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=DEV_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(reflections_router)
app.include_router(nudges_router)
app.include_router(profile_router)
app.include_router(goals_router)
app.include_router(dashboard_router)

if settings.telegram_enabled:
    from app.api import telegram
    app.include_router(telegram.router)
