"""
Local SQLite database — Phase 1 (local-first).

Connection factory, schema init, and seed for single-user local mode.
All data lives at data/human-leverage.db (relative to the backend/ working directory).

Phase 6: replace this module with Supabase clients in db/supabase.py.
"""

import json
import logging
import sqlite3
from contextlib import contextmanager
from pathlib import Path

logger = logging.getLogger(__name__)

LOCAL_USER_ID = "00000000-0000-0000-0000-000000000001"
_DB_PATH: Path | None = None


def get_db_path() -> Path:
    global _DB_PATH
    if _DB_PATH is None:
        from app.config import settings
        _DB_PATH = Path(settings.db_path)
    return _DB_PATH


@contextmanager
def get_conn():
    """Yield a SQLite connection with row_factory set to dict-like rows."""
    path = get_db_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(path))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> None:
    """Create tables and seed the default user profile. Idempotent."""
    with get_conn() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS profiles (
                id                TEXT PRIMARY KEY,
                name              TEXT NOT NULL DEFAULT 'You',
                timezone          TEXT NOT NULL DEFAULT 'UTC',
                daily_plan_time   TEXT NOT NULL DEFAULT '08:00',
                weekly_review_day TEXT NOT NULL DEFAULT 'Sunday',
                bot_blocked       INTEGER NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS reflections (
                id         TEXT PRIMARY KEY,
                user_id    TEXT NOT NULL,
                text       TEXT NOT NULL,
                embedding  TEXT,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS user_model (
                user_id      TEXT PRIMARY KEY,
                model_json   TEXT NOT NULL DEFAULT '{}',
                last_updated TEXT
            );

            CREATE TABLE IF NOT EXISTS commitments (
                id          TEXT PRIMARY KEY,
                user_id     TEXT NOT NULL,
                text        TEXT NOT NULL,
                deadline    TEXT,
                status      TEXT NOT NULL DEFAULT 'active',
                defer_count INTEGER NOT NULL DEFAULT 0,
                created_at  TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS nudge_log (
                id         TEXT PRIMARY KEY,
                user_id    TEXT NOT NULL,
                message    TEXT NOT NULL,
                nudge_type TEXT NOT NULL DEFAULT 'daily',
                sent_at    TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS goals (
                id          TEXT PRIMARY KEY,
                user_id     TEXT NOT NULL,
                domain      TEXT NOT NULL,
                horizon     TEXT NOT NULL,
                text        TEXT NOT NULL,
                progress    REAL NOT NULL DEFAULT 0,
                target_val  REAL,
                current_val REAL,
                unit        TEXT,
                note        TEXT,
                status      TEXT NOT NULL DEFAULT 'active',
                sort_order  INTEGER NOT NULL DEFAULT 0,
                created_at  TEXT NOT NULL
            );
        """)

        # Seed default profile (idempotent — INSERT OR IGNORE)
        conn.execute(
            """
            INSERT OR IGNORE INTO profiles (id, name, timezone, daily_plan_time, weekly_review_day)
            VALUES (?, ?, ?, ?, ?)
            """,
            (LOCAL_USER_ID, "You", "UTC", "08:00", "Sunday"),
        )

        # Seed empty user model
        conn.execute(
            "INSERT OR IGNORE INTO user_model (user_id, model_json) VALUES (?, ?)",
            (LOCAL_USER_ID, "{}"),
        )

        # Seed starter goals (idempotent — fixed IDs, INSERT OR IGNORE)
        _seed_goals(conn)

        # Idempotent column migrations
        _migrate_columns(conn)

    logger.info("SQLite DB initialised at %s", get_db_path())


def _migrate_columns(conn) -> None:
    """Add new columns to existing tables without dropping data. Safe to run repeatedly."""
    existing = {row[1] for row in conn.execute("PRAGMA table_info(goals)").fetchall()}
    if "priority" not in existing:
        conn.execute("ALTER TABLE goals ADD COLUMN priority INTEGER NOT NULL DEFAULT 2")


def _seed_goals(conn) -> None:
    """Seed placeholder goals for all 4 domains × 3 horizons. Idempotent."""
    from datetime import datetime, timezone
    now = datetime.now(tz=timezone.utc).isoformat()
    uid = LOCAL_USER_ID
    goals = [
        # (id, domain, horizon, text, progress, target_val, current_val, unit, note, sort_order)
        # Work
        ("goal-work-year",  uid, "work", "year",  "Launch Human-Leverage Phase 1 with 30 active users",       18, None,    None,   None, "Phase 1 in 6 weeks", 0),
        ("goal-work-month", uid, "work", "month", "Complete dashboard MVP + coaching loop",                   65, None,    None,   None, None,                 1),
        ("goal-work-week",  uid, "work", "week",  "Ship dashboard cockpit view",                               0, None,    None,   None, None,                 2),
        # Family
        ("goal-family-year",  uid, "family", "year",  "Weekly family dinners without phone",                  55, None,    None,   None, "% consistency",      0),
        ("goal-family-month", uid, "family", "month", "Plan one family day trip",                              0, None,    None,   None, "Not started",        1),
        ("goal-family-week",  uid, "family", "week",  "1hr quality time — no devices",                        0, None,    None,   None, None,                 2),
        # Financial
        ("goal-fin-year",  uid, "financial", "year",  "Save ¥50,000 for product investment runway",          22, 50000.0, 11200.0, "¥", None,                 0),
        ("goal-fin-month", uid, "financial", "month", "Reduce API spend below ¥500",                         76, 500.0,   380.0,   "¥", "on track",           1),
        ("goal-fin-week",  uid, "financial", "week",  "Review March spending",                                 0, None,    None,   None, None,                 2),
        # Learning
        ("goal-learn-year",  uid, "learning", "year",  "Internalize 24 books with cognitive model cards",    17, 24.0,    4.0,   "books", "12 cards",         0),
        ("goal-learn-month", uid, "learning", "month", "Finish 'The Personal MBA' + extract models",         70, 20.0,    14.0,  "chapters", "Ch. 14 of 20",   1),
        ("goal-learn-week",  uid, "learning", "week",  "Read 2 chapters",                                     0, None,    None,   None, None,                 2),
    ]
    for (gid, user_id, domain, horizon, text, progress,
         target_val, current_val, unit, note, sort_order) in goals:
        conn.execute(
            """INSERT OR IGNORE INTO goals
               (id, user_id, domain, horizon, text, progress, target_val, current_val,
                unit, note, status, sort_order, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)""",
            (gid, user_id, domain, horizon, text, progress,
             target_val, current_val, unit, note, sort_order, now),
        )


def row_to_dict(row: sqlite3.Row) -> dict:
    return dict(row)


def parse_embedding(embedding_json: str | None) -> list[float] | None:
    if embedding_json is None:
        return None
    return json.loads(embedding_json)


def dump_embedding(embedding: list[float]) -> str:
    return json.dumps(embedding)
