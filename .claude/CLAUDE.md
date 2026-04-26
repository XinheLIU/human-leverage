Last updated: 2026-04-26

## Design System

Always read `DESIGN.md` before making visual or UI decisions.

All font choices, colors, spacing, component patterns, and aesthetic direction are defined there. Do not deviate without explicit user approval. In QA mode, flag any code that does not match `DESIGN.md`.

## Architecture

Always read `ARCHITECTURE.md` before making infrastructure decisions.

This project is local-first until Phase 6: SQLite, no Supabase, no Telegram/Feishu delivery, no multi-user auth. Build and dogfood locally before cloud migration.

## Build Workflow

When the user asks to build, recommend the `tdd-builder` approach and use it as the default workflow. Calling the `tdd-builder` agent is optional; the important part is the handoff and discipline:

```text
clarify if vague -> spec -> plan -> tasks with tests -> analyze -> red/green/refactor
```

Build rules:

- Start from a reviewed plan/spec when one exists.
- If the ask is vague, clarify before writing code.
- Make tests mandatory for each behavior.
- Write tests before implementation and verify the expected red state.
- Implement the smallest change that makes the targeted test pass.
- Refactor only after tests are green.
- Do not skip, weaken, or delete tests to make progress.
- Preserve a clear handoff: source plan, files touched, tests added, tests run, and next slice.

---

## Current Status

Phase 1 Coaching Core is complete and dogfoodable locally.

Current app shape:

- FastAPI backend with local SQLite.
- Next.js dashboard.
- Coach is the only unlocked product layer.
- Accumulate, Learn, Grow, and Automate remain locked sidebar phases.
- `/coach` currently has stats, AI nudge, goals, and reflection input.
- P0 polish is complete: theme toggle, onboarding wizard, browser notifications, goal editing, language-based goal input, and goal horizon filtering.

## Active Work

Build the 7-day compounding loop inside `/coach`:

```text
messy input -> focus decision -> execution proof -> growth evidence
```

Use this as the source of truth:

- `.gstack/projects/ceo-plans/2026-04-26-7-day-compounding-loop.md`

Supporting files:

- `.gstack/projects/xhl-main-design-20260426-224545.md` - office-hours framing and selected Approach A.
- `.gstack/projects/human-leverage/xhl-main-test-plan-20260426-233414.md` - QA test plan.
- `AGENTS.md` - current dashboard and next-step checklist.
- `DESIGN.md` - UI system.
- `ARCHITECTURE.md` - current architecture.

Reviews are complete:

- CEO review complete.
- Design review complete.
- Engineering review refreshed and clean.
- Critical gaps: 0.

## Next Implementation Focus

Implement backend foundation first:

1. `backend/app/db/local.py`
   - add `tasks`
   - add `focus_moves`
   - add `accumulation_records`
   - add enum `CHECK` constraints
   - add partial unique index for one accumulation record per completed task

2. `backend/app/db/repositories/tasks.py`
   - task CRUD
   - focus move CRUD
   - idempotent task completion

3. `backend/app/db/repositories/accumulation.py`
   - create/get/update accumulation records
   - canonical tag normalization
   - proof panel aggregation
   - newest-first bounded ledger

4. `backend/app/db/repositories/reflections.py`
   - make `store_reflection` accept nullable embedding

5. API routers:
   - `backend/app/api/capture.py`
   - `backend/app/api/tasks.py`
   - `backend/app/api/accumulation.py`
   - register routers in `backend/app/main.py`

6. Tests:
   - use `backend/tests/conftest.py` temp SQLite pattern
   - mock LLM calls
   - cover all critical paths in `.gstack/projects/human-leverage/xhl-main-test-plan-20260426-233414.md`

After backend tests pass, build `/coach` UI from the design-review section of the active plan.

## Not Next

Do not start these yet:

- Full `/accumulate` route.
- Growth graph.
- Obsidian, Readwise, or Calendar ingestion.
- Cloud migration.
- Supabase auth/RLS.
- Telegram/Feishu delivery.

## Starting The System

```bash
# Terminal 1 - backend
cd backend && uv run uvicorn app.main:app --reload --port 8000

# Terminal 2 - frontend
cd web && npm run dev
```
