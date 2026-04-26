# TODOS

_Updated 2026-03-29: Reprioritized for local-first ALL features. Build and dogfood everything locally before cloud. See PLAN.md for implementation checklist._

## P0 — Phase 1 Polish (now)

### Fix Goal Editing UX
**What:** Year and Month goal Edit buttons appear non-functional (0.6 opacity makes them look disabled). Make Edit buttons always clearly clickable regardless of active horizon.
**Why:** Blocks dogfooding — can't edit goals without this fix.
**Effort:** XS
**Depends on:** Nothing

### Goal Setting LUI (Language-Based)
**What:** Add a lightweight language-based goal capture flow, either as onboarding or as a focused conversational input path.
**Why:** The old Telegram onboarding collected annual goals, but Phase 1 local-first no longer exposes that flow.
**Effort:** S
**Depends on:** Goal editing fix

### Web-Based Onboarding Flow
**What:** When the system starts with an empty profile, show an onboarding wizard: name, timezone, daily nudge time, weekly review day, Three Anchor Questions.
**Why:** Seeds the UserModel properly, makes the product feel complete from first use.
**Effort:** S
**Depends on:** Phase 1 local-first backend working

### Browser Notification API for Nudge Delivery
**What:** When the scheduler writes a new nudge to nudge_log, fire a desktop browser notification.
**Why:** Closest replacement for Telegram push. Makes coaching feel ambient.
**Effort:** S
**Depends on:** Phase 1 local-first loop working end-to-end

## P1 — Phase 2: Accumulate (LOCAL)

### Reflection Classification Engine
**What:** LLM-based tagging of each reflection as think/do + category (pattern, taste signal, execution gap, commitment, completion, learning).
**Why:** Foundation for the accumulation engine and Think-Do balance.
**Effort:** M
**Depends on:** Phase 1 dogfooding validated (14+ days daily use)

### Accumulation Engine
**What:** Auto-extract structured insights from reflections. Store as typed insight objects in SQLite.
**Why:** Core feature of the Accumulate layer — makes reflections compound.
**Effort:** M
**Depends on:** Reflection classification

### Accumulate Page
**What:** Build the `/accumulate` page — chronological timeline of auto-extracted insights with type filters.
**Why:** Unlocks the Accumulate sidebar item. Makes accumulation visible.
**Effort:** M
**Depends on:** Accumulation engine

### Obsidian Vault Integration
**What:** Read local Obsidian vault, parse markdown, chunk, embed, store in SQLite. Make vault notes available as RAG context.
**Why:** Connects the user's existing knowledge base to coaching.
**Effort:** M
**Depends on:** Nothing (can build in parallel with accumulation engine)

### Google Calendar Integration
**What:** OAuth read-only to Google Calendar. Store events in SQLite. Reference today's meetings in daily nudge.
**Why:** Morning brief with calendar context makes coaching feel ambient.
**Effort:** M
**Depends on:** Nothing (can build in parallel)

### Readwise/Kindle Integration
**What:** Readwise API → ingest highlights into knowledge base.
**Why:** Reading highlights are high-signal knowledge worth cross-referencing.
**Effort:** S
**Depends on:** Knowledge serendipity engine (or can be ingested standalone)

### Knowledge Serendipity Engine
**What:** Post-ingestion RAG cross-reference: when new content is added, find connections to past reflections.
**Why:** "You wrote about X six weeks ago — this book directly addresses it." Highest-value knowledge feature.
**Effort:** M
**Depends on:** Obsidian vault integration or Readwise integration

## P2 — Phase 3: Learn (LOCAL)

### Book/PDF Ingestion Pipeline
**What:** PDF extraction → text chunks → embeddings → SQLite. New tables for knowledge items and chunks.
**Why:** Foundation for the learning layer.
**Effort:** M
**Depends on:** Phase 2 accumulation working

### Cognitive Model Cards
**What:** Extract mental models from books via LLM. Store as structured cards (title, principle, source, tags).
**Why:** Makes book knowledge actionable and referenceable in coaching.
**Effort:** M
**Depends on:** Book ingestion pipeline

### Learning OS
**What:** Learning roadmaps tied to goals, weekly study plans in daily nudges, "What Would [Mentor] Say?" lens.
**Why:** Connects knowledge to action through coaching.
**Effort:** L
**Depends on:** Cognitive model cards

### Learn Page
**What:** Build the `/learn` page — library of ingested books, model cards, learning roadmaps.
**Why:** Unlocks the Learn sidebar item.
**Effort:** M
**Depends on:** Learning OS

## P3 — Phase 4: Grow (LOCAL)

### Deep Generalist Growth Map
**What:** L1-L4 skill pyramid with sub-skills, self-assessed + AI-suggested levels, evidence links.
**Why:** Makes skill development visible and trackable.
**Effort:** L
**Depends on:** Phase 3 learning features working

### Yin-Yang Dashboard + Compounding Metrics
**What:** Think-Do balance as dynamic graphic, compounding metrics over time.
**Why:** Visual proof that the system is working.
**Effort:** M
**Depends on:** Growth map

### Grow Page
**What:** Build the `/grow` page — interactive skill pyramid + visualizations.
**Why:** Unlocks the Grow sidebar item.
**Effort:** M
**Depends on:** Growth map + visualizations

## P4 — Phase 5: Automate (LOCAL, decision gate)

### Automation Engine
**What:** Personal finance, content pipeline, data/analytical automation. Four maturity levels (L1-L4).
**Why:** Removes repetitive manual work.
**Effort:** L
**Depends on:** Phase 4 dogfooding reveals demand. Skip if no demand.

## P5 — Phase 6: Cloud + Multi-User

### Supabase Migration
**What:** Migrate SQLite → Supabase (Postgres + pgvector + auth + RLS). Deploy backend + frontend.
**Why:** Required for multi-user support.
**Effort:** L
**Depends on:** Full product validated locally (all 5 sidebar items working)

### Telegram Bot Deployment
**What:** Wire existing bot handlers, register webhook, identity bridge, idempotency.
**Why:** Push notification channel for multi-user.
**Effort:** M
**Depends on:** Supabase migration

### Feishu/Lark Integration
**What:** Add Feishu as a coaching channel alongside Telegram.
**Why:** Critical for Chinese-speaking users. Better API than WeChat.
**Effort:** L
**Depends on:** Telegram bot validated

### Landing Page CTA Rework
**What:** Update landing page primary CTA from "Start in Telegram" to whatever the Phase 6 entry point is.
**Effort:** XS
**Depends on:** Phase 6 deployment

### RLS Policy Tests
**What:** pgTAP tests verifying Row Level Security policies scope data to the authenticated user.
**Why:** One missing policy means user A sees user B's reflections.
**Effort:** S
**Depends on:** Supabase migration

## Future — Lower Priority

### Voice-First Reflection
**What:** Voice memo input (Whisper/Deepgram transcription) alongside text reflections.
**Effort:** S
**Depends on:** Text coaching validated

### Coaching Personality Modes
**What:** Adaptive coaching style — 'Tough Love', 'Supportive', 'Socratic' based on user state.
**Effort:** S (primarily prompt engineering)
**Depends on:** Coaching voice established

### Exportable Year in Review
**What:** Auto-generated annual growth report.
**Effort:** M
**Depends on:** 6+ months of user data

### Revised LLM Cost Model
**What:** Complete cost model covering all LLM calls across all phases.
**Effort:** S
**Depends on:** Multiple phases shipping (need real token counts)
