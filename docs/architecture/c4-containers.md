# Container Diagram — Human-Leverage

Last updated: 2026-04-19

Level 2 of the C4 model. Shows the deployable containers and their relationships.

For system-level context, see [c4-context.md](c4-context.md). For architectural decisions, see [ARCHITECTURE.md](../../ARCHITECTURE.md).

## Diagram

```mermaid
C4Container
  title Container Diagram — Human-Leverage (Phase 1)

  Person(user, "User", "Single local user — no account required")

  System_Ext(llm, "LLM Provider", "Qwen (DashScope), Claude (Anthropic), or DeepSeek — selected via LLM_PROVIDER env var. OpenAI text-embedding-3-small always used for embeddings.")

  Container_Boundary(hl, "Human-Leverage") {
    Container(web, "Web Dashboard", "Next.js 14, TypeScript", "Reflection input, goal grid, nudge display. Polls /api/nudges/latest every 60s and fires Browser Notification API when a new nudge arrives.")
    Container(api, "Coaching API", "Python 3.12, FastAPI", "REST endpoints + embedded APScheduler. Scheduler fires every 60s, generates nudge at the user's configured daily_plan_time, writes result to nudge_log.")
    ContainerDb(db, "Local Database", "SQLite 3", "Single-file store: profiles, reflections (with 1536-dim embeddings), goals, nudge_log, user_model, commitments.")
  }

  Rel(user, web, "Views dashboard, enters reflections", "Browser on :3000")
  Rel(web, api, "REST calls: reflections, goals, nudges, profile, dashboard stats", "JSON/HTTP on :8000")
  Rel(api, db, "Reads and writes all user data", "SQLite file I/O")
  Rel(api, llm, "Generates nudge/review text and text embeddings", "JSON/HTTPS")

  UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

## Non-obvious behaviors

### Scheduler dual-mode operation

APScheduler runs **inside the FastAPI process** — it is not a separate container. It is initialized in [`backend/app/scheduler/runner.py:get_scheduler`](../../backend/app/scheduler/runner.py) and started in [`backend/app/main.py:17–36`](../../backend/app/main.py).

Every 60 seconds the scheduler checks whether the current local time (user's timezone) matches their configured `daily_plan_time`. If it does and no nudge has been sent today:

1. Calls `generate_daily_nudge()` → LLM API
2. Writes the result to `nudge_log` in SQLite
3. **Phase 1 stops here.** The nudge sits in `nudge_log` until the web dashboard polls for it.
4. **Phase 6:** additionally calls `ptb.bot.send_message()` to push the nudge to Telegram.

Weekly review follows the same pattern, firing at 18:00 on the user's configured `weekly_review_day`.

### Browser notification polling

[`web/lib/nudge-notifications.ts`](../../web/lib/nudge-notifications.ts) polls `GET /api/nudges/latest` every 60 seconds. When the response's `sent_at` timestamp advances (i.e., a new nudge was generated), it calls `new Notification(...)` via the Browser Notification API. This is the Phase 1 substitute for Telegram push.

### Pluggable LLM backend

[`backend/app/coaching/llm.py`](../../backend/app/coaching/llm.py) dispatches to the provider named in `LLM_PROVIDER`. The default in `.env.example` is `qwen-plus` (DashScope). Embeddings **always** route to OpenAI `text-embedding-3-small` regardless of `LLM_PROVIDER`.

The RAG layer ([`backend/app/coaching/rag.py`](../../backend/app/coaching/rag.py)) stores embeddings as serialized numpy arrays in SQLite and computes cosine similarity with numpy at query time. No external vector database is needed at single-user scale; the switch to pgvector happens in Phase 6.

## API surface

All REST endpoints served by the Coaching API are documented in [docs/API.md](../API.md).
