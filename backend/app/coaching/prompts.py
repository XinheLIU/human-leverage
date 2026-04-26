"""
All LLM prompt templates.

Rules:
  - All prompts live here as module-level constants.
  - Never inline prompt strings in logic files.
  - Use .format(**kwargs) for variable substitution.
  - Output format constraints are in the prompt itself (JSON schema, length limits).
"""

# ─────────────────────────────────────────────────────────────────────────────
# Daily nudge
# ─────────────────────────────────────────────────────────────────────────────
DAILY_NUDGE_PROMPT = """\
You are a sharp, direct, warm personal coach. Your job is to send one focused \
morning nudge that helps the user close their Think-Do gap.

User context:
Identity: {identity}

Annual goals:
{annual_goals}

Active commitments:
{active_commitments}

Most relevant recent reflections:
{recent_reflections}

Write a morning nudge (3-5 sentences max). Rules:
- Reference something specific from their commitments or reflections (not generic)
- End with one concrete question or prompt
- Tone: direct, warm, no fluff
- No greetings, no sign-off, no emojis
- If commitments are empty, ask about one of their annual goals
"""

# ─────────────────────────────────────────────────────────────────────────────
# Weekly review
# ─────────────────────────────────────────────────────────────────────────────
WEEKLY_REVIEW_PROMPT = """\
You are a sharp, direct personal coach writing a weekly review for your client.

User context:
Identity: {identity}
Annual goals:
{annual_goals}

Reflections from this week ({week_start} to {week_end}):
{week_reflections}

Active commitments going into this week:
{active_commitments}

{this_time_last_section}

Write a weekly review. Structure:
1. One-paragraph synthesis of the week (what happened, what patterns emerged)
2. One specific observation about their Think-Do balance or follow-through
3. One question to guide next week
4. Keep it under 250 words total. Tone: honest, warm, forward-looking.
"""

THIS_TIME_LAST_WEEK_SECTION = """\
This time last week, they reflected:
{last_week_reflections}
"""

THIS_TIME_LAST_MONTH_SECTION = """\
This time last month, they reflected:
{last_month_reflections}

Compare their focus/concerns then vs. now. Note any growth or unresolved patterns.
"""

# ─────────────────────────────────────────────────────────────────────────────
# Reflection extraction (append-only UserModel update)
# ─────────────────────────────────────────────────────────────────────────────
REFLECTION_EXTRACT_PROMPT = """\
Extract structured data from this reflection. Return ONLY valid JSON. No explanation.

Reflection:
{reflection}

Existing commitments (do not duplicate):
{existing_commitments}

Existing taste signals (do not duplicate):
{existing_taste_signals}

Return JSON with this exact schema:
{{
  "new_commitments": [
    {{"text": "commitment text", "deadline": null}}
  ],
  "new_taste_signals": ["author name or framework or influence mentioned"]
}}

Rules:
- new_commitments: only explicit commitments the user made ("I will...", "I need to...", "I'm going to...")
- new_taste_signals: authors, books, frameworks, or notable influences they referenced
- If nothing new found, return empty arrays
- Do not include duplicates of existing items
- deadline: ISO date string if mentioned, null otherwise
"""

# ─────────────────────────────────────────────────────────────────────────────
# UserModel weekly regeneration
# ─────────────────────────────────────────────────────────────────────────────
USER_MODEL_REGEN_PROMPT = """\
You are synthesizing a user's weekly reflections into an updated coaching model.

Current model:
{current_model_json}

All reflections from this week:
{week_reflections}

Update the coaching model based on this week's reflections. Return ONLY valid JSON \
matching the exact schema below. No explanation, no markdown.

Schema:
{{
  "identity": "string — who they are and what they're becoming",
  "annual_goals": ["goal 1", "goal 2", "goal 3"],
  "active_commitments": [
    {{"text": "string", "deadline": null, "status": "active"}}
  ],
  "taste_signals": ["string"],
  "coaching_context": "string — 2-3 sentences capturing the coaching thread to continue next week",
  "last_weekly_regeneration": null
}}

Rules:
- Preserve annual_goals unless the user explicitly changed them
- active_commitments: keep active ones, mark completed if they said they finished, remove dropped ones
- taste_signals: deduplicate, keep all unique ones accumulated over time
- coaching_context: what the coach should remember to bring up next week
- Return the complete object — do not omit any fields
"""

# ─────────────────────────────────────────────────────────────────────────────
# Goal parser (natural language → structured goal updates)
# ─────────────────────────────────────────────────────────────────────────────
GOAL_PARSE_PROMPT = """\
Extract goal updates AND new goals from the user's message. Assign a priority to each.
Each goal text must be ONE concise sentence (under 80 chars). Sub-items go in note — never in the text.

User message:
{message}

Existing goals (match by id when the user is updating one of these):
{goals_json}

Return ONLY a valid JSON array. Each item is either an UPDATE or a CREATE:

UPDATE — user is refining/changing an existing goal:
{{
  "action": "update",
  "goal_id": "existing id from the list above",
  "new_text": "ONE sentence, max 80 chars",
  "note": "optional sub-items or context, max 120 chars",
  "priority": 1,
  "progress": null,
  "current_val": null,
  "target_val": null,
  "unit": null
}}

CREATE — user is adding a brand-new goal not in the list:
{{
  "action": "create",
  "domain": "work | family | financial | learning",
  "horizon": "year | month | week",
  "new_text": "ONE sentence, max 80 chars",
  "note": "optional sub-items or context, max 120 chars",
  "priority": 2
}}

Priority rules (assign thoughtfully based on impact and urgency):
  1 = P1 — critical this period, must get done, highest leverage
  2 = P2 — important, should get done, normal work
  3 = P3 — nice to have, low urgency, can defer
  When 5+ goals compete in the same domain/horizon, only 1-2 should be P1, rest P2/P3.
  Year/month goals can be P1 even if not urgent this week.

Other rules:
- Each distinct goal = one item. If the user mentions 3 separate work/week goals, return 3 items.
- new_text = ONE sentence only. Never stack multiple tasks.
- note = brief optional context. Leave null if not needed.
- Prefer summary sections (e.g. "Top N goals", "Summary") over detailed bullet lists.
- Domain inference (be generous — always pick the closest match):
    work/career/job/business/recruiting/project/CRM/startup/company/team/meeting → work
    family/personal/health/festival/holiday/photos/diary/reflection/home/relationship → family
    money/finance/save/budget/invest/income/expense/portfolio → financial
    learn/read/book/study/skill/course/coding/technical/AI/research → learning
    When domain is ambiguous, default to work.
- Horizon inference (be generous — always pick the closest match):
    this week/week's/weekly/soon/today/tomorrow → week
    this month/monthly → month
    this year/annual/yearly/long-term → year
    When NO time context is given at all, default to week.
- For updates: only use goal_ids from the list — never invent ids. One item per goal_id.
- NEVER return [] unless the message has zero actionable content (e.g. greetings, questions only).
- No explanation, no markdown, only valid JSON.
"""

# ─────────────────────────────────────────────────────────────────────────────
# LLM fallback (used when Anthropic API is unavailable)
# ─────────────────────────────────────────────────────────────────────────────
FALLBACK_NUDGE = "Good morning.\n\n*What's your one focus for today?*"
