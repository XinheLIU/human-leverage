# Human-Leverage — Architecture & Technical Decisions
_Last updated: 2026-03-29_

---

## What this is

An ambient coaching OS. Enter reflections via web UI, receive AI-generated daily nudges and weekly reviews personalised to your goals, reflections, and open commitments. Everything compounds — every reflection becomes part of a searchable, embeddable knowledge base. Five product layers: Coach → Accumulate → Learn → Grow → Automate, all built and dogfooded locally before cloud migration.

---

## System overview — Phases 1-5 (Local)

```
User → Next.js Dashboard → FastAPI Backend → Anthropic Claude
        (all 5 layers)         ↓                    ↓
                            SQLite DB          OpenAI Embeddings
                            (+ embedding BLOBs)
                                ↓
                        Local Obsidian Vault (Phase 2+)
                        Google Calendar API (Phase 2+)
                        Readwise API (Phase 2+)
```

Phases 1-5 run entirely on your local machine. No cloud services except LLM APIs (Claude + OpenAI embeddings) and read-only OAuth to external services (Calendar, Readwise). Single user, no auth. Each phase unlocks one sidebar item (Coach → Accumulate → Learn → Grow → Automate).

## System overview — Phase 6 (Cloud + Multi-User)

```
User → Telegram Bot → FastAPI Backend → Anthropic Claude
                            ↓
                       Supabase DB (Postgres + pgvector)
                            ↓
                    Next.js Dashboard (all 5 layers)
```

---

## Tech stack

### Backend
| Layer | Choice | Why |
|-------|--------|-----|
| Language | Python 3.12 | Async-first, best AI/ML library ecosystem |
| Framework | FastAPI | Async, fast, clean OpenAPI docs |
| Package manager | uv | 10-100x faster than pip, lockfile support |
| Bot library | python-telegram-bot v21 | Async, webhook mode, ConversationHandler |
| LLM | Anthropic Claude (`claude-sonnet-4-6`) | Best instruction-following for coaching prompts |
| Embeddings | OpenAI `text-embedding-3-small` (1536 dims) | Cost-effective, strong semantic quality |
| Scheduler | APScheduler (`AsyncIOScheduler`) | In-process, no Redis/Celery needed at Phase 1 scale |
| Task runner | Makefile | Simple, no extra tooling |

### Database — Phases 1-5 (Local)
| Layer | Choice | Why |
|-------|--------|-----|
| Database | SQLite | Zero setup, runs locally, no server process needed. Scales to all 5 feature phases at single-user volume. |
| Vector search | numpy cosine similarity (in-memory) | At single-user scale (<10k reflections + knowledge chunks), brute-force cosine sim is sub-10ms. No pgvector needed. |
| Auth | None (single user, hardcoded ID) | It's your machine. No multi-tenancy needed. |
| Knowledge storage | SQLite tables for books, chunks, model cards, insights | Same DB, new tables per phase. No schema migration complexity. |

### Database — Phase 6 (Cloud)
| Layer | Choice | Why |
|-------|--------|-----|
| Database | Supabase (Postgres 17) | Postgres + Auth + RLS + pgvector in one |
| Vector search | pgvector IVFFlat (lists=100) | Built into Postgres, no separate vector DB needed |
| Auth | Supabase Auth | JWT-based, supports magic link + email/password |
| RLS | Row Level Security on all user tables | Security at the database layer, not just app layer |

### Frontend
| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Next.js 14 (App Router) | Server components, streaming, strong TypeScript support |
| Styling | Pure CSS custom properties | No Tailwind — matches DESIGN.md token system exactly |
| Supabase client | `@supabase/ssr` | Correct cookie-based session handling for App Router |
| Auth | Supabase magic link + password | Passwordless preferred; password as fallback |

---

## Key architectural decisions

### 1. Local-first ALL features _(updated 2026-03-29)_
ALL five product layers (Coach, Accumulate, Learn, Grow, Automate) are built and dogfooded locally on SQLite before any cloud migration. Each phase unlocks one sidebar item. Cloud + multi-user (Phase 6) only happens after the full product is validated. Rationale: no point adding users if only 1/5 of the product works.

### 2. Web UI as primary interface (Phases 1-5), Telegram as Phase 6
Phases 1-5: reflections entered via web dashboard text input, nudges displayed on the coach page. Phase 6: Telegram bot added for ambient push notifications. Feishu/Lark as third channel for Chinese users. WeChat rejected (48-hour session window blocks ambient loop).

### 3. numpy cosine similarity for local vector search _(updated 2026-03-29)_
At single-user scale (<10k reflections + knowledge chunks, ~20MB of embeddings), brute-force cosine similarity using numpy is sub-10ms. No pgvector, no FAISS needed. Embeddings stored as BLOBs in SQLite. This scales through all local phases (1-5). Phase 6 migrates to pgvector IVFFlat inside Postgres.

### 4. SECURITY INVOKER on `match_reflections()` _(Phase 6)_
The vector search SQL function uses `SECURITY INVOKER` (runs as the calling user), not `SECURITY DEFINER`. Postgres RLS applies inside the function — a user-scoped JWT cannot retrieve another user's reflections. Backed by pgTAP test. Not applicable to Phases 1-5 (single user, SQLite).

### 5. Telegram identity bridge _(Phase 6)_
Telegram users don't have emails. When a user runs `/start`, the backend creates a Supabase Auth user with a synthetic email `{tg_user_id}@tg.human-leverage.app` and a user-scoped JWT signed with `SUPABASE_JWT_SECRET`.

### 6. Webhook idempotency table _(Phase 6)_
Telegram retries webhooks if it doesn't receive a 200 quickly. Every incoming `update_id` is inserted into `telegram_processed_updates` before processing. On duplicate, silently dropped.

### 6. UserModel as append-only + sanity-checked regen
The `user_model` table stores a JSONB blob updated after every reflection. Appends never overwrite. On weekly review, the LLM fully regenerates the model — but `is_valid_regeneration()` guards against all-empty LLM output wiping the user's accumulated history.

### 7. Recency-weighted RAG
Reflections are retrieved via cosine similarity, then re-ranked with an exponential decay weight: `exp(-days * ln(2) / half_life_days)`. Daily nudge uses `half_life=14` (recent bias). Weekly review uses `half_life=365` (full context).

### 8. No Tailwind
The design system (see DESIGN.md) is defined entirely in CSS custom properties. Tailwind's utility classes would fight against the token system. All styles use `var(--token-name)` inline or in `globals.css`.

### 9. Theme flash prevention
The theme (dark/light) is stored in `localStorage`. An inline `<script>` in `<head>` reads it and sets `data-theme` on `<html>` before first paint, preventing flash of wrong theme.

### 10. Single-user mode (Phases 1-5) _(updated 2026-03-29)_
Phases 1-5 have no auth. A hardcoded user ID is used for all operations. `NEXT_PUBLIC_DEV_BYPASS_AUTH=true` is the permanent mode for local phases, not a dev convenience. The frontend fetches data from the backend API, which reads from the local SQLite DB. No RLS needed (single user, local DB, no network exposure). Phase 6 re-enables Supabase auth.

---

## Database schema

```
auth.users          ← Supabase managed
profiles            ← extends auth.users, one row per user
reflections         ← free-text entries from Telegram, with pgvector embedding
user_model          ← JSONB blob, one row per user, append-only updates
commitments         ← active goals extracted from reflections
telegram_processed_updates  ← idempotency table, no RLS, service role only
nudge_log           ← daily/weekly coaching messages, for dashboard display
```

All user-data tables have RLS enabled with 4 policies (SELECT/INSERT/UPDATE/DELETE) scoped to `auth.uid()`.

---

## File structure

```
human-leverage/
├── backend/
│   ├── app/
│   │   ├── api/            # Webhook + health endpoints
│   │   ├── bot/            # Telegram handlers (onboarding, reflection, commands)
│   │   ├── coaching/       # RAG, LLM wrapper, prompts, daily nudge, weekly review, user model
│   │   ├── db/             # Supabase clients + repositories
│   │   └── scheduler/      # APScheduler jobs
│   ├── supabase/
│   │   ├── migrations/     # 4 SQL migration files
│   │   └── tests/          # pgTAP RLS tests (16 tests)
│   └── tests/              # Pytest unit tests
└── web/
    ├── app/
    │   ├── (dashboard)/    # Coach page, settings page, dashboard layout
    │   ├── auth/callback/  # OAuth/magic link exchange
    │   ├── login/          # Password sign-in page
    │   └── page.tsx        # Landing page
    ├── components/
    │   ├── coach/          # InsightCard, CoachEmptyState
    │   ├── layout/         # Sidebar, NavItem
    │   ├── settings/       # AccountSection, CoachingSection, ThemeToggle
    │   └── ui/             # Button, Badge
    └── lib/
        ├── supabase/       # Browser + server Supabase clients
        ├── theme.ts        # Theme system + flash prevention script
        └── dev-mock.ts     # Mock data for local UI dev
```

---

## Environment variables

See `.env.example` for full list.

### Phases 1-5 (Local) — only these are needed:

| Variable | Used by | Purpose |
|----------|---------|---------|
| `ANTHROPIC_API_KEY` | Backend | Claude API for coaching generation |
| `OPENAI_API_KEY` | Backend | text-embedding-3-small for RAG |
| `OBSIDIAN_VAULT_PATH` | Backend (Phase 2+) | Path to local Obsidian vault for knowledge ingestion |
| `GOOGLE_CALENDAR_CREDENTIALS` | Backend (Phase 2+) | OAuth credentials for read-only calendar access |

### Phase 6 (Cloud) — additional variables:

| Variable | Used by | Purpose |
|----------|---------|---------|
| `SUPABASE_URL` | Backend + Frontend | Supabase project URL |
| `SUPABASE_ANON_KEY` | Frontend | Supabase public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Backend | Bypass RLS for system operations |
| `SUPABASE_JWT_SECRET` | Backend | Sign user-scoped JWTs for Telegram users |
| `TELEGRAM_BOT_TOKEN` | Backend | Telegram bot API token |
| `TELEGRAM_WEBHOOK_SECRET` | Backend | Validate incoming webhook requests |
| `TELEGRAM_BOT_USERNAME` | Backend | Bot username for deep links |
| `NEXT_PUBLIC_DEV_BYPASS_AUTH` | Frontend | Skip auth (always true in Phases 1-5) |
