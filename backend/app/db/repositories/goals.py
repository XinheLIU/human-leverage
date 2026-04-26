import uuid
from datetime import datetime, timezone

from app.db.local import get_conn, row_to_dict


def get_goals(user_id: str) -> list[dict]:
    with get_conn() as conn:
        rows = conn.execute(
            """SELECT id, domain, horizon, text, progress, target_val, current_val,
                      unit, note, status, sort_order, priority, created_at
               FROM goals
               WHERE user_id = ? AND status != 'dropped'
               ORDER BY domain, priority ASC, sort_order ASC""",
            (user_id,),
        ).fetchall()
    return [row_to_dict(r) for r in rows]


def update_goal(goal_id: str, user_id: str, **fields) -> dict | None:
    allowed = {"text", "progress", "target_val", "current_val", "unit", "note", "status", "priority"}
    updates = {k: v for k, v in fields.items() if k in allowed}
    if not updates:
        return None
    set_clause = ", ".join(f"{k} = ?" for k in updates)
    values = list(updates.values()) + [goal_id, user_id]
    with get_conn() as conn:
        conn.execute(
            f"UPDATE goals SET {set_clause} WHERE id = ? AND user_id = ?",
            values,
        )
        row = conn.execute(
            "SELECT * FROM goals WHERE id = ? AND user_id = ?",
            (goal_id, user_id),
        ).fetchone()
    return row_to_dict(row) if row else None


def add_goal(user_id: str, domain: str, horizon: str, text: str,
             progress: float = 0, target_val: float | None = None,
             current_val: float | None = None, unit: str | None = None,
             note: str | None = None, sort_order: int = 0, priority: int = 2) -> dict:
    goal_id = str(uuid.uuid4())
    created_at = datetime.now(tz=timezone.utc).isoformat()
    with get_conn() as conn:
        conn.execute(
            """INSERT INTO goals
               (id, user_id, domain, horizon, text, progress, target_val, current_val,
                unit, note, status, sort_order, priority, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)""",
            (goal_id, user_id, domain, horizon, text, progress,
             target_val, current_val, unit, note, sort_order, priority, created_at),
        )
    return {"id": goal_id, "user_id": user_id, "domain": domain, "horizon": horizon,
            "text": text, "progress": progress, "target_val": target_val,
            "current_val": current_val, "unit": unit, "note": note,
            "status": "active", "sort_order": sort_order, "priority": priority, "created_at": created_at}


def get_dashboard_stats(user_id: str) -> dict:
    from datetime import date, timedelta

    with get_conn() as conn:
        # Reflection count (all-time)
        reflections_total = conn.execute(
            "SELECT COUNT(*) FROM reflections WHERE user_id = ?", (user_id,)
        ).fetchone()[0]

        # Completed commitments (all-time)
        completed_total = conn.execute(
            "SELECT COUNT(*) FROM commitments WHERE user_id = ? AND status = 'completed'",
            (user_id,),
        ).fetchone()[0]

        # Active goals count
        active_goals = conn.execute(
            "SELECT COUNT(*) FROM goals WHERE user_id = ? AND status = 'active'",
            (user_id,),
        ).fetchone()[0]

        # Goals with any progress (for alignment %)
        goals_with_progress = conn.execute(
            "SELECT COUNT(*) FROM goals WHERE user_id = ? AND status = 'active' AND progress > 0",
            (user_id,),
        ).fetchone()[0]

        # Reflection dates for streak
        date_rows = conn.execute(
            """SELECT DISTINCT date(created_at) as d
               FROM reflections WHERE user_id = ?
               ORDER BY d DESC""",
            (user_id,),
        ).fetchall()

    # Think-Do ratio: completed commitments / reflections
    think_do_ratio = round(completed_total / max(reflections_total, 1), 2)

    # Goal alignment: % of active goals with any progress
    alignment_pct = round(goals_with_progress / max(active_goals, 1) * 100) if active_goals else 0

    # Streak: consecutive days with reflections (counting backward from today or yesterday)
    dates = {row[0] for row in date_rows}
    today = date.today()
    streak = 0
    current = today
    while current.isoformat() in dates:
        streak += 1
        current -= timedelta(days=1)
    # If nothing today, check if streak started yesterday
    if streak == 0:
        current = today - timedelta(days=1)
        while current.isoformat() in dates:
            streak += 1
            current -= timedelta(days=1)

    # Personal best streak (simple: check longest run in history)
    sorted_dates = sorted(dates)
    best = 0
    run = 0
    prev = None
    for d_str in sorted_dates:
        d = date.fromisoformat(d_str)
        if prev and (d - prev).days == 1:
            run += 1
        else:
            run = 1
        best = max(best, run)
        prev = d

    return {
        "think_do_ratio": think_do_ratio,
        "alignment_pct": alignment_pct,
        "active_goals": active_goals,
        "streak_days": streak,
        "streak_is_personal_best": streak > 0 and streak >= best,
    }
