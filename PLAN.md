# Human-Leverage — Build Plan
_Updated 2026-03-29: Local-first ALL features. Build and dogfood everything locally before cloud migration._

---

## Strategy

Build for yourself first. Run everything on your local PC — web dashboard, FastAPI backend, SQLite database. Build ALL five product layers (Coach, Accumulate, Learn, Grow, Automate) locally and validate each with real personal data. Only add cloud infrastructure and messenger integrations when the full product works and you're ready to share with friends.

**Principle:** No cloud complexity until the product is proven. Each phase unlocks one sidebar item. Cloud migration is a single event after all features are validated.

---

## Current Status
- ✅ Phase 1 complete (2026-03-27) — coaching core running locally
- ✅ P0 polish done: landing page redesign, dark/light mode toggle
- 🔄 Dogfooding Phase 1 + finishing P0 polish (goal editing, onboarding)
- ⬜ Phase 2 (Accumulate) not started

---

## Phase 1 — Coaching Core (LOCAL) ✅ COMPLETE

**Goal:** End-to-end coaching loop running on your local machine. You use it daily.
**Unlocks:** Dashboard sidebar item

### 1A: SQLite Backend ✅
- ✅ `db/local.py` — SQLite init, connection factory, schema creation
- ✅ Seeded default user profile (name, timezone, daily_plan_time, weekly_review_day)
- ✅ `db/repositories/reflections.py` — SQLite
- ✅ `db/repositories/profiles.py` — SQLite
- ✅ `db/repositories/user_model.py` — SQLite
- ✅ `db/repositories/commitments.py` — SQLite
- ✅ `db/repositories/nudge_log.py` — new, SQLite
- ✅ Supabase/Telegram env vars optional in `config.py`
- ✅ `main.py` — PTB init conditional, CORS middleware, `init_db()` on startup

### 1B: Local RAG ✅
- ✅ `coaching/rag.py` — numpy cosine similarity replaces pgvector RPC
- ✅ Zero-reflections case handled (returns empty list)

### 1C: Web API ✅
- ✅ `api/reflections.py` — `POST /api/reflections`, `GET /api/reflections`
- ✅ `api/nudges.py` — `GET /api/nudges/latest`
- ✅ `api/profile.py` — `GET/PATCH /api/profile`
- ✅ `api/goals.py` — `GET/POST/PATCH /api/goals`
- ✅ `api/dashboard.py` — `GET /api/dashboard/stats`

### 1D: Scheduler Decoupling ✅
- ✅ `scheduler/jobs.py` — `bot=None` default, writes to nudge_log only
- ✅ `scheduler/runner.py` — bot optional

### 1E: Frontend Wiring ✅
- ✅ `web/lib/api.ts` — backend API client
- ✅ Coach page fetches from backend API
- ✅ `ReflectionInput` component (⌘+Enter submit)
- ✅ `GoalDomainGrid` component (4 domains × 3 horizons, inline editing)
- ✅ Settings page reads/writes via backend API
- ✅ Landing page (asymmetric editorial layout)
- ✅ Dark/light mode toggle

### 1F: Tests ✅
- ✅ 28 tests passing, 2 Phase 2 tests skipped

### Phase 1 P0 Polish (in progress)
- ✅ Landing page feature grid redesign
- ✅ Dark/light mode toggle
- [ ] Fix goal editing (Year/Month rows appear non-editable — opacity UX issue)
- [ ] Goal Setting LUI (language-based goal capture)
- [ ] Web-based onboarding flow (name, timezone, Three Anchor Questions)
- [ ] Browser notification API for nudge delivery

**Gate → Phase 2:** You use it daily for 14+ days. Daily nudges feel useful, not generic. Weekly review references your actual reflections.

---

## Phase 2 — Accumulate (LOCAL)

**Goal:** Auto-extract structured insights from your reflections. See patterns emerging over time. Connect your knowledge sources.
**Unlocks:** Accumulate sidebar item

### 2A: Reflection Classification
- [ ] LLM-based tagging: classify each reflection as think/do + category (pattern, taste signal, execution gap, commitment, completion, learning)
- [ ] Store tags in `reflections` table (new columns or separate `reflection_tags` table)
- [ ] Think-Do balance: rolling 7-day ratio from classified reflections (replace current heuristic)

### 2B: Accumulation Engine
- [ ] Auto-extract structured insights from reflections via LLM
- [ ] Insight types: patterns, commitments, completions, taste signals, learnings
- [ ] New `insights` table in SQLite (id, user_id, type, text, source_reflection_id, created_at)
- [ ] Accumulation timeline API: `GET /api/insights`

### 2C: Accumulate Page
- [ ] `/accumulate` page — chronological timeline of auto-extracted insights
- [ ] Filter by type (patterns, commitments, completions, etc.)
- [ ] Think-Do balance bar visualization on dashboard
- [ ] Link insights back to source reflections

### 2D: Passive Context — Obsidian Vault
- [ ] Read local Obsidian vault (configurable path in settings)
- [ ] Parse markdown files → chunk → embed → store in SQLite
- [ ] Vault notes available as RAG context for coaching
- [ ] Incremental re-index (only process changed files)

### 2E: Passive Context — Calendar & Reading
- [ ] Google Calendar OAuth (read-only) → store events in SQLite
- [ ] Morning brief references today's meetings in daily nudge
- [ ] Readwise/Kindle highlights API → ingest into knowledge base
- [ ] Knowledge serendipity: post-ingestion RAG cross-reference with past reflections

**Gate → Phase 3:** Accumulation feels valuable. Auto-extracted insights are meaningful, not noise. Think-Do ratio is insightful. At least 1 passive context source connected and useful.

---

## Phase 3 — Learn (LOCAL)

**Goal:** Ingest books and papers. Extract mental models. Generate learning roadmaps tied to your goals.
**Unlocks:** Learn sidebar item

### 3A: Book/PDF Ingestion Pipeline
- [ ] PDF extraction (PyMuPDF/pdfplumber) → text chunks → embeddings → SQLite
- [ ] New `knowledge_items` table (id, title, author, type, chunks_count, created_at)
- [ ] New `knowledge_chunks` table (id, item_id, text, embedding, chunk_index)
- [ ] Ingestion API: `POST /api/knowledge/ingest`

### 3B: Cognitive Model Cards
- [ ] Extract mental models from ingested books via LLM
- [ ] Card fields: title, principle, source (book/reflection), tags (L1-L4 taxonomy)
- [ ] New `model_cards` table
- [ ] Cards referenced in daily/weekly coaching prompts

### 3C: Learning OS
- [ ] Learning roadmaps tied to annual goals (auto-generated from user model + ingested content)
- [ ] Weekly study plans integrated into daily nudges
- [ ] "What Would [Mentor] Say?" lens (RAG scoped to specific author's content)

### 3D: Learn Page
- [ ] `/learn` page — library of ingested books, model cards, learning roadmaps
- [ ] Browse model cards by taxonomy (L1-L4)
- [ ] Study progress tracking

**Gate → Phase 4:** 10+ books/papers ingested. Cognitive model cards used in coaching. Learning roadmaps feel actionable, not generic.

---

## Phase 4 — Grow (LOCAL)

**Goal:** Visualize your skill development. See compounding over weeks and months.
**Unlocks:** Grow sidebar item

### 4A: Deep Generalist Growth Map
- [ ] L1-L4 skill pyramid (Meta Skills, Expression, Business Cognition, Technical Execution)
- [ ] Sub-skills within each layer, self-assessed + AI-suggested levels
- [ ] Evidence links: each skill level backed by reflections, books, completions
- [ ] New `skill_profile` table (user_id, skill, level, evidence_ids, updated_at)

### 4B: Visualizations
- [ ] `/grow` page — interactive skill pyramid
- [ ] Yin-Yang dashboard (Think-Do balance as dynamic graphic with trend lines)
- [ ] Compounding metrics: visible accumulation over weeks/months
- [ ] Coach nudges for skill gaps

**Gate → Phase 5:** Growth map reflects actual skills (not just placeholders). Can see compounding over 4+ weeks of data.

---

## Phase 5 — Automate (LOCAL) — Decision Gate

**Goal:** Remove repetitive manual work with user-approved automations.
**Unlocks:** Automate sidebar item

**Decision gate:** Only proceed if Phase 4 dogfooding reveals genuine demand for automation.

### 5A: Automation Engine
- [ ] Four maturity levels: L1 (auto-collect) → L2 (auto-classify) → L3 (auto-analyze) → L4 (auto-execute)
- [ ] Personal finance: auto-categorize transactions, weekly summaries, anomaly alerts
- [ ] Content pipeline: auto-draft posts from reflections, schedule publishing
- [ ] Data/analytical: recurring reports, metric dashboards, trend analysis

### 5B: Automate Page
- [ ] `/automate` page — manage active automations
- [ ] Automation log: what ran, what it produced
- [ ] Manual override / approval for L4 actions

**Gate → Phase 6:** At least 1 automation running and saving real time. Full product validated locally — all 5 sidebar items unlocked and useful. Ready to share.

---

## Phase 6 — Cloud + Multi-User

**Goal:** Share with 5-10 friends. Deploy to cloud. Add messaging channels.

### 6A: Supabase Migration
- [ ] Migrate SQLite → Supabase (Postgres + pgvector + auth + RLS)
- [ ] Re-enable RLS policies (4 per table, scoped to `auth.uid()`)
- [ ] Migrate local data to cloud
- [ ] Deploy backend (Fly.io / Render)
- [ ] Deploy frontend (Vercel)

### 6B: Auth & Multi-User
- [ ] Supabase Auth (magic link + password)
- [ ] Multi-user data isolation (RLS tests via pgTAP — 16 tests already written)
- [ ] Onboarding flow adapted for new users

### 6C: Telegram Bot
- [ ] Wire existing bot handlers (`bot/` directory — already written)
- [ ] Register webhook against deployed URL
- [ ] Telegram identity bridge (`{tg_user_id}@tg.human-leverage.app`)
- [ ] Webhook idempotency (table + unique constraint — already written)
- [ ] Landing page CTA update

### 6D: Additional Channels
- [ ] Feishu/Lark integration (spike API first)

### 6E: Production Hardening
- [ ] pgTAP RLS tests (run against cloud Supabase)
- [ ] pg_cron TTL cleanup job
- [ ] Supabase auth redirect URLs for prod domain
- [ ] Full smoke test end-to-end
- [ ] Privacy policy and terms of service

**Success:** 5-10 friends onboarded. Day-7 retention > 30%.

---

## Picking This Up Next Session — Start Here

### Environment
```bash
# Terminal 1 — backend
cd backend && uv run uvicorn app.main:app --reload --port 8000

# Terminal 2 — frontend
cd web && npm run dev
```

### What to do next
1. Finish Phase 1 P0 polish (goal editing fix, onboarding flow)
2. Dogfood Phase 1 for 2+ weeks
3. When ready, start Phase 2A (reflection classification)

### Key files
| File | What it is |
|------|-----------|
| `ARCHITECTURE.md` | Tech stack + all key decisions |
| `DESIGN.md` | Design system — fonts, colors, spacing. Read before any UI work |
| `TODOS.md` | Prioritized backlog |
| `.gstack/projects/ceo-plans/2026-03-22-ambient-os.md` | Full strategic plan (vision, phases, metrics) |
| `backend/.env` | API keys (`ANTHROPIC_API_KEY` + `OPENAI_API_KEY` only needed locally) |
| `web/.env.local` | Frontend env vars |
