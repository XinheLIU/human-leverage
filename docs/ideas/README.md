> **Status:** Historical / superseded ideas — consolidated for reference.
> Current implementation plan lives in [PLAN.md](../../PLAN.md) and `.gstack/projects/ceo-plans/2026-03-22-ambient-os.md`.
> Last updated: 2026-04-26

# Personal OS — Vision & Ideas Archive

This document merges three earlier idea drafts:

1. **SecondMe** — the personal-coach product concept (originally `secondme.md`).
2. **AOKM** — the Action-Oriented Knowledge Management architecture (originally `AKOM.md`).
3. **User notes** — phase-by-phase change-of-ideas (originally `TODOs-user.md`).

Sections 1–2 describe the product vision. Sections 3–5 describe the knowledge architecture that supports it. Section 6 lays out two roadmap drafts (30-day rollout + 6-phase plan).

---

## 1. Vision: A Personal Operating Layer

SecondMe is a personal coach system designed to help a person operate with more clarity, focus, and consistency. It integrates fragmented data — calendar events, meetings, tasks, learning goals, financial information — and turns that context into practical next actions.

The goal is not another dashboard of passive information. It is a system that continuously answers a more important question: **what should I do next, and is it aligned with my long-term goals?**

In that sense, SecondMe is a personal operating layer that helps people think more clearly, act more deliberately, and accumulate progress over time.

---

## 2. Three Core Capabilities

Three layers form a complete loop of decision-making, learning, and automation.

### 2.1 Personal Coach

The coaching layer understands current context and translates it into action.

**Inputs**
- Calendar data
- Meeting notes, transcripts, and conclusions
- Project progress, task status, blockers
- Quarterly and annual goals

**Outputs**
- Daily and weekly to-do lists with minimal executable steps
- A personal management board for tracking multiple projects
- Goal-alignment reminders that check whether today's actions support bigger priorities
- Focus guidance: the single most important thing to work on today

Over time the coach grows more valuable through memory:
- Repeated behavioral patterns
- A library of failure modes and common reasons for drift
- A library of effective strategies that have worked before

The result is a system that becomes more personalized and realistic — helping the user act based on actual constraints, actual goals, and actual patterns.

### 2.2 Creation & Learning — a Learning OS

The learning layer helps a person decide *what* to learn and how to build stronger mental models.

**Purpose**
- Accelerate the learning of structured knowledge
- Form a personal cognitive model instead of scattered notes
- Improve judgment about what is worth learning and what can be ignored

**Outputs**
- Learning roadmaps
- Weekly study plans
- Cognitive model cards
- Suggestions for learning priorities

Most people do not lack information. They suffer from weak filtering, poor sequencing, and the inability to turn information into durable understanding.

### 2.3 Automation Engine

Once coaching and learning are stable, automation removes repetitive work and builds compounding systems.

**Initial directions**
- Personal finance and bookkeeping
- Data science / analytical workflows

**Layered build-out**
- L1: Automatic information collection
- L2: Automatic classification and cleaning
- L3: Automatic analysis and reminders
- L4: Automatic execution (reporting, archiving)

**Outputs**
- Weekly financial summaries
- Key metrics dashboards
- Anomaly alerts
- A reusable library of automation scripts

The value of this layer is leverage — turning recurring manual effort into background systems.

### 2.4 Why the Coach Comes First

1. Build the personal coach first
2. Build the learning system second
3. Expand automation third

The coaching layer produces the fastest and most visible improvement in execution and focus. The learning and automation layers become much more powerful once a stable decision-making and review loop exists. Without the coach, learning becomes disconnected and automation becomes fragmented.

### 2.5 Three Questions That Define v1

- What are the three most important goals for this year?
- At what time each day should SecondMe generate the daily plan?
- On which day each week should the user run a fixed review?

These define the rhythm of the entire system: what the engine optimizes for, when it intervenes, and how it creates accountability.

---

## 3. Knowledge Management — AOKM

**Action-Oriented Knowledge Management** is the data/architecture substrate underneath the coach + learning + automation loop. It rests on three pillars.

### 3.1 Three Pillars

- **Proactive Push & Context-Awareness** — The system understands current work context. When you're writing about "cybernetics," it surfaces the Norbert Wiener quote you excerpted two years ago, or auto-generates a draft from past notes. Knowledge no longer needs to be searched — it actively finds the user. The degree of proactivity is governed by the [Autonomy Dial](#41-autonomy-dial).

- **Notes as Actions** — Notes are callable tools, not dead text. A "How to do SEO optimization" checklist becomes an Agent execution plan: the Agent reads it, checks your site item by item, and produces a report. Each note is classified by **Actionability Level** during ingestion:
  - **Executable** — structured checklists, step-by-step procedures, parameterised templates. Can become Agent plans.
  - **Referenceable** — summaries, insights, opinions. Feed RAG retrieval; not directly executed.
  - **Generative** — incomplete ideas, prompts, brainstorming. Seed new content but need human shaping first.

- **Self-Organization & Entropy Reduction** — The Agent works silently in the background, using idle compute to organize the knowledge base: building links, generating tags, summarizing topics, finding contradictions, merging duplicates. **Rule: self-organization only ever touches Level 1 (index layer), never Level 2 (originals).** Merging means merging index nodes; contradictions are flagged for user review, not auto-resolved.

### 3.2 Multi-Layer Memory

**Level 2 — Originals (File System / Drive)**
- Books, original files, raw artifacts
- **Immutable**: self-organization and agents never modify this layer

**Level 1 — Knowledge Index (Graph / Vector Store)**
- Article summaries, chunks, and their relationships
- *Vector memory* handles local semantic matching; *graph memory* handles global structure and multi-hop reasoning
- This is the layer self-organization operates on (link building, tag generation, deduplication, contradiction flagging)

**Level 0 — Working Context** (split into two)
- **L0-ephemeral** — agent's working memory for the current session/task. Discarded or archived when the task ends.
- **L0-persistent** — user profile, preferences, tag lists, interaction history. Durable across sessions; this is the long-term memory used for filtering and personalization. May be stored as special nodes in L1 so preferences are queryable through the same RAG pipeline.

### 3.3 Two Modes — Explore & Exploit

Each mode has its own pipeline. Both share the same memory layers and Agent Skills, but differ in entry point and orchestration.

#### Explore Mode (Information Digest)

`Source → Ingest → Filter → Distill → Store (L1/L2)`

No goal required. Runs continuously or on schedule.

1. **Ingest** — Scan predefined sources, save into the knowledge base.
   - Replace repetitive, high-volume, rule-clear operations (multi-channel scraping, formatting, batch draft generation), starting with RSS feeds.
   - Filtering — early stage: manually curate high-signal materials into "context packages"; advanced: upgrade to retrieval-augmented generation against note libraries and databases.
   - AI generates formatted summaries, indexes them, and establishes three-tier knowledge storage (originals in L2, summaries/indexes in L1).

2. **Filter** by "related to me".
   - L0-persistent records identity and preference info; can be manually confirmed during cold start.
   - Tagging and prioritization: user inputs a tag list (e.g. `AI ToB`, `AI Research / RL`, `business model`, `Finance / financial agent`).

3. **Distill & Build Relationships** with existing knowledge (using *Agent Skills*).
   - **Ontology tagging** — Class (key topics), Attributes, Relations.
   - **Actionability classification** — Executable / Referenceable / Generative.
   - **Abstract by article type** — e.g. for course notes, a detailed summary in below-level-3 markdown headings.

#### Exploit Mode (Task-based Learning)

`Goal → Retrieve → Reason → Output (draft) → Human Review → Publish`

Goal-driven, triggered by user.

1. **Define task** (e.g. "build a data agent").
2. **Prompt engineering** to make it structured.
3. **Plan** — break the task down.
4. **Retrieve** — actively query the internal knowledge base (RAG) plus external DeepResearch (similar to NotebookLM, using Skills).
5. **Write out** in different styles → produces a **draft**.
   - Restructure expression for different audiences (boss, developer, client): structure, tone, medium (doc / PPT / script).
   - Multi-modal, multi-channel distribution: same knowledge core, different format deliverables.
   - **Reverse prompting** — have AI infer the prompt behind a good result, solidify as a reusable template, deposit in the knowledge base.
6. **Human review** — user reviews, edits, or approves.
7. **Publish agent** — promote draft to final artifact and distribute (boss / team / external).

---

## 4. Governance & Control

Most design tensions reduce to one question: **who has authority — the Agent or the user — and when?**

### 4.1 Autonomy Dial

User-configurable, three levels. Set globally; overridable per-task or per-knowledge-area.

| Level | Behavior | Example |
|-------|----------|---------|
| **Silent** | System indexes and organizes but never surfaces anything unprompted. User always pulls. | Cold start, sensitive domains |
| **Suggest** *(default)* | Recommendations appear as non-intrusive suggestions (sidebar, "related notes" panel). User accepts or dismisses. | Daily knowledge work |
| **Auto** | System injects relevant knowledge directly into the working context (e.g. auto-inserts a draft paragraph). | Trusted, high-frequency workflows |

### 4.2 Draft-Before-Publish

Every Agent output starts as a **draft** — including proactive push results. Nothing leaves the system as a final artifact until the user promotes it.

- **Explore** — proactive push → draft in review queue / sidebar → user accepts or dismisses.
- **Exploit** — Agent output → draft → human review → approved artifact → publish agent.

For trusted, low-stakes outputs (auto-tagging, link suggestions), users can define **auto-approve rules** that skip the review queue. These rules are themselves governed by the Autonomy Dial.

### 4.3 Layer Separation

| Layer | Mutable by Agent? | Mutable by User? |
|-------|-------------------|-------------------|
| L2 (Originals) | No | Yes |
| L1 (Knowledge Index) | Yes (index nodes, links, tags only) | Yes |
| L0-persistent (Profile) | Append-only (interaction history) | Yes |
| L0-ephemeral (Working Memory) | Yes | Yes |

Self-organization proposals (merge, deduplicate, resolve contradiction) that exceed the current Autonomy Dial level are queued for user review rather than auto-applied.

---

## 5. MVKS — Minimum Viable Knowledge System

Supports version control, citeable retrieval (RAG), and agent invocation:

1. **Knowledge layer** — break knowledge into independently usable chunks, each tagged with an Actionability Level.
2. **Data layer** — retrievable, judgable metadata (ontology tags, actionability, source lineage).
3. **Interaction layer** — invoke knowledge stably through Skills / Prompt Templates.
4. **Evaluation layer** — correction loop via Agent Eval and Critic–Refine; validates self-organization proposals before they apply.

**Knowledge Ops** — ongoing maintenance: versioning chunks, auditing agent changes, monitoring index quality, tuning the Autonomy Dial based on user feedback.

---

## 6. Architecture Sketch

A five-layer system at a high level.

- **Input layer** — calendar, meetings, tasks, learning data, financial data
- **Memory layer** — short-term context + long-term behavioral memory
- **Decision layer** — goal-alignment engine for prioritization, trade-offs, focus
- **Execution layer** — task breakdown, reminders, automation actions
- **Review layer** — outcome evaluation, feedback written back into memory

Useful personal intelligence is not just data collection; it requires a loop. The system must **observe → interpret → recommend → execute → learn**. Without the review layer it never improves; without the decision layer it becomes a passive archive.

---

## 7. Roadmaps

Two evolving drafts of the rollout plan.

### 7.1 30-Day Rollout (early draft)

**Phase 1 — Weeks 1-2: personal coach core**
- Connect calendar data
- Connect meeting summaries
- Generate daily to-dos
- Create a weekly review template

Deliverables: a daily brief (priorities, risks, next steps); a weekly review (completion rate, reasons for deviation, next week's focus).

**Phase 2 — Week 3: learning system**
- Build a learning goal tree
- Auto-generate weekly learning plans
- Capture and refine cognitive model cards

**Phase 3 — Week 4: selective automation**
- Connect bookkeeping / financial data
- Automate categorization and weekly summaries
- Build one or two stable automation workflows

### 7.2 6-Phase Plan (later revision — Human Leverage Personal OS)

**Phase 1** — GTD data modeling, fast manual capture, core dashboards, visible completed work, strict 7-day local dogfooding validation rules.
有两个看板：每天分类的 todo 和总 todo；用户可以编辑、打卡、并记录。

**Phase 2** — AI-powered reflection classification, daily data extraction, actionable daily reports, strategic priority refocusing.
用户输入：每日想法 + 工作记录（工作日记）+ 每日学习。
AI process：知识库、工作知识库、反思复盘、灯塔来信（导师分析所有数据，这里建立 prompt）。

**Phase 3** — Unbiased weekly reviews to surface productivity gaps, bottlenecks, strategic drift; drive tangible behavior changes.
深化灯塔来信分析；非结构化数据库。

**Phase 4** — Local knowledge foundation: markdown support, content chunking, embeddings, cited RAG retrieval, optional Obsidian vault integration.

**Phase 5** — Learning System / 情报中心: structured insight extraction, centralized insight storage, chronological accumulation timeline, cross-content connection prompts.

**Phase 6** — Gradual rollout of learning tracking, growth mapping, controlled automation; eventual cloud / multi-user migration as final steps.

---

## What Comes Next

Once the v1 anchor questions are answered, the concrete next step is to define:

- A v1 feature list for the MVP
- A data-source integration checklist
- Daily and weekly prompt templates
- An execution dashboard structure covering tasks, goals, and reviews

The larger ambition: a system that helps a person manage themselves with the same seriousness and precision that strong operators use to manage companies — reducing drift, improving focus, and making long-term progress more deliberate.
