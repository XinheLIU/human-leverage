# System Context — Human-Leverage

Last updated: 2026-04-19

Level 1 of the C4 model. Shows Human-Leverage in relation to its user and external systems across both the current Phase 1 (local-only) and the planned Phase 6 (cloud + multi-user) deployment.

For architectural decisions and the full phase roadmap, see [ARCHITECTURE.md](../../ARCHITECTURE.md).

## Diagram

```mermaid
C4Context
  title System Context — Human-Leverage

  Person(user, "User", "Single local user in Phase 1; no account or signup required")

  System(hl, "Human-Leverage", "Ambient coaching OS: reflection capture, goal tracking, AI-generated daily nudges and weekly reviews")

  System_Ext(llm, "LLM Cloud APIs", "Qwen (DashScope), Claude (Anthropic), or DeepSeek — selected via LLM_PROVIDER env var. OpenAI text-embedding-3-small is always used for embeddings regardless of provider.")
  System_Ext(telegram, "Telegram Platform", "Phase 6: delivers coaching nudges and weekly reviews to the user's mobile device")
  System_Ext(supabase, "Supabase", "Phase 6: Postgres + pgvector + Auth for multi-user cloud deployment; replaces local SQLite")

  Rel(user, hl, "Enters reflections, views goals and nudges", "Browser")
  Rel(hl, llm, "Generates nudge/review text and text embeddings", "JSON/HTTPS")
  Rel(hl, telegram, "Sends coaching messages [Phase 6]", "HTTPS")
  Rel(hl, supabase, "Persists user data [Phase 6]", "PostgreSQL/HTTPS")

  UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

## Phase boundary

The core architectural constraint is: **all five product layers are built and dogfooded locally before any cloud migration**. In Phase 1, Human-Leverage is a two-process local app — FastAPI backend + Next.js frontend — with no external data dependencies beyond the LLM cloud APIs.

Supabase and Telegram are **not in the data path** until Phase 6. The local SQLite database and Browser Notification API serve as their Phase 1 equivalents:

| Phase 1 (local) | Phase 6 replacement |
|---|---|
| SQLite single-file database | Supabase (Postgres + pgvector) |
| Browser Notification API (polling) | Telegram Bot push messages |
| `LOCAL_USER_ID` hardcoded identity | Supabase Auth + RLS |

See [c4-containers.md](c4-containers.md) for the internal container breakdown.
