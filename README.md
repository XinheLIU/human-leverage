# Human-Leverage

**A personal operating layer for people who want to live with more agency.**

Last updated: 2026-04-26

![Human Leverage](human-leverage.png)

---

## Why this exists

Most people don't suffer from a lack of information. They suffer from drift.

Goals get fuzzy. Calendars fill up with things that aren't priorities. Notes pile up and nobody re-reads them. Insights from last quarter never reach this quarter's decisions. Strong operators run companies with weekly reviews, dashboards, and feedback loops — yet manage their own lives with sticky notes and willpower.

**Human-Leverage is the system that closes that gap for one person.** It watches your context, asks one honest question every day —

> *What should you do next, and is it aligned with what matters?*

— and turns your scattered reflections, calendar, and notes into a compounding loop of decisions, learning, and automation.

This isn't another dashboard. It's an ambient coach that runs locally, knows your goals, remembers your patterns, and surfaces the next move *before* you ask.

---

## The five layers

Human-Leverage is built as five stacked product layers. Each unlocks one sidebar item; each phase ships before the next begins.

| Layer | What it does | Status |
| ----- | ------------ | ------ |
| **1. Coach** | Daily nudges & weekly reviews grounded in your goals, commitments, and reflections | ✅ shipped, dogfooding |
| **2. Accumulate** | Auto-extract insights from reflections; chronological knowledge timeline; passive context from Obsidian, Calendar, Readwise | 🔄 next |
| **3. Learn** | Cited RAG over your notes; learning roadmaps; cognitive model cards | ⬜ |
| **4. Grow** | Unbiased weekly reviews surfacing drift, bottlenecks, behavior change | ⬜ |
| **5. Automate** | Bookkeeping, dashboards, anomaly alerts, reusable agent skills | ⬜ |

Each layer feeds the next. Coaching only works if you *capture*; capture only compounds if you *learn*; learning only changes you if you *review*; reviews only scale if you *automate*.

---

## What's working today

The **Coach** layer runs end-to-end on your laptop:

- Capture reflections through a clean web dashboard (⌘+Enter to submit)
- Set goals across four life domains × three time horizons
- An LLM grounded in your goals + recent reflections writes daily nudges and weekly reviews
- A scheduler ticks on your timezone — nothing leaves your machine
- Local SQLite + numpy cosine similarity for RAG. No Supabase. No accounts. No telemetry.

The whole stack starts with two `make` commands.

---

## Stack

- **Backend** — Python 3.12, FastAPI, [uv](https://docs.astral.sh/uv/), APScheduler
- **LLM** — pluggable provider (`LLM_PROVIDER`; default Qwen Plus, Anthropic Claude supported); OpenAI `text-embedding-3-small` for embeddings
- **DB** — SQLite (Phases 1–5, local) → Supabase (Phase 6, cloud opt-in)
- **Frontend** — Next.js 14 app router, TypeScript, hand-written CSS — no UI library
- **Bot** — python-telegram-bot v21 (Phase 6, optional)

Architecture details: [ARCHITECTURE.md](ARCHITECTURE.md). Design system: [DESIGN.md](DESIGN.md). Vision deep-dive: [docs/ideas/README.md](docs/ideas/README.md).

---

## Try it in 5 minutes

```bash
# Prereqs: Python 3.12+, uv, Node 20+, an LLM key + OpenAI key for embeddings

make install
cp .env.example backend/.env   # set LLM_PROVIDER + matching API key + OPENAI_API_KEY

make dev-backend               # terminal 1
make dev-web                   # terminal 2 → http://localhost:3000/coach
```

That's it. The SQLite DB is created on first run. No cloud account required.

```bash
cd backend && uv run pytest    # run the test suite
```

---

## Roadmap

We are mid-Phase-1 dogfooding and finishing P0 polish (goal-edit UX, web onboarding wizard, browser notifications). Phase 2 (Accumulate) starts when daily use is friction-free.

See [PLAN.md](PLAN.md) for the full phase breakdown and current task list.

The strategy is uncompromising: **build and dogfood ALL five layers locally before any cloud migration.** No premature scaling, no half-finished surfaces. Cloud is a single event in Phase 6 — when the product is proven, not before.

---

## Why participate

If you've ever felt the gap between *what you said this year was about* and *what you actually spent today doing* — you are the user. You're also a candidate contributor.

This project is opinionated and small enough that one person can shift it materially. Good places to start:

- **Use it.** Run it for a week. Open an issue with everything that felt broken or vague. Dogfooding feedback is more valuable than code right now.
- **Build a layer.** Phase 2 (Accumulate) needs a reflection classifier and an Obsidian sync. Phase 3 (Learn) needs cited RAG. Each layer is self-contained.
- **Bring an integration.** Calendar, Readwise, banking, screen-time — anything that adds passive context.
- **Sharpen the prompts.** The daily-nudge and weekly-review prompts are the soul of the coach. Better prompts beat bigger models.
- **Improve the design.** [DESIGN.md](DESIGN.md) is the source of truth. The UI has plenty of rough edges.

Open a PR, file an issue, or just tell us what your version of "what should I do next?" looks like. The goal is a system that helps a person manage themselves with the same seriousness strong operators use to manage companies — and that takes more than one person's taste.

---

## License

TBD — interim use is personal and non-commercial.
