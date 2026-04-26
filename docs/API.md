# API Reference — Human-Leverage Backend

Last updated: 2026-04-19

Base URL (local): `http://localhost:8000`

All endpoints in Phase 1 operate on a single hardcoded local user (`LOCAL_USER_ID`, defined in [`backend/app/db/local.py`](../backend/app/db/local.py)). There is no authentication in Phase 1. The Telegram webhook endpoint (`POST /webhook/telegram`) is only registered when `TELEGRAM_ENABLED=true` and is documented separately at the end.

---

## Health

### `GET /health`

**Source:** [`backend/app/api/health.py:6`](../backend/app/api/health.py#L6)

Returns 200 when the FastAPI process is running.

**Response**
```json
{ "status": "ok" }
```

---

## Reflections

### `POST /api/reflections`

**Source:** [`backend/app/api/reflections.py:15`](../backend/app/api/reflections.py#L15)

Create a reflection. Embeds the text via OpenAI and stores it with the embedding for RAG retrieval.

**Request body**
```json
{ "text": "Spent the morning deep in a hard problem. Starting to see the shape of it." }
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `text` | `string` | Yes | Trimmed; 422 if empty after trim |

**Response** `201`
```json
{
  "id": "uuid",
  "user_id": "local",
  "text": "Spent the morning deep in a hard problem...",
  "embedding": "[0.012, -0.034, ...]",
  "created_at": "2026-04-19T09:00:00"
}
```

**Errors**
- `422` — empty text
- `502` — OpenAI embedding call failed (check `OPENAI_API_KEY`)

---

### `GET /api/reflections`

**Source:** [`backend/app/api/reflections.py:26`](../backend/app/api/reflections.py#L26)

Return recent reflections, newest first.

**Query parameters**

| Param | Type | Default | Notes |
|---|---|---|---|
| `limit` | `int` | `50` | Maximum rows returned |

**Response** `200` — array of reflection objects (same shape as POST response, `embedding` field included).

---

## Nudges

### `GET /api/nudges/latest`

**Source:** [`backend/app/api/nudges.py:11`](../backend/app/api/nudges.py#L11)

Return the most recent entry from `nudge_log`. Returns `{}` if no nudge has been generated yet.

**Response** `200`
```json
{
  "id": "uuid",
  "user_id": "local",
  "message": "Good morning. You said your focus this week is...",
  "nudge_type": "daily",
  "sent_at": "2026-04-19T08:00:00"
}
```

`nudge_type` is `"daily"` or `"weekly"`.

---

### `POST /api/nudges/trigger`

**Source:** [`backend/app/api/nudges.py:17`](../backend/app/api/nudges.py#L17)

Manually trigger nudge generation. Intended for Phase 1 dogfooding — bypasses the scheduler's time-window check.

**Query parameters**

| Param | Type | Default | Notes |
|---|---|---|---|
| `nudge_type` | `string` | `"daily"` | `"daily"` or `"weekly"` |

**Response** `200`
```json
{
  "ok": true,
  "nudge_type": "daily",
  "message": "Good morning. Based on your reflections this week..."
}
```

**Errors**
- `500` — LLM call failed; detail includes the exception message

---

## Profile

### `GET /api/profile`

**Source:** [`backend/app/api/profile.py:26`](../backend/app/api/profile.py#L26)

Return the local user's profile.

**Response** `200`
```json
{
  "id": "local",
  "name": "XHL",
  "timezone": "Asia/Shanghai",
  "daily_plan_time": "08:00",
  "weekly_review_day": "sunday",
  "bot_blocked": false
}
```

**Errors**
- `404` — profile row not found (only possible before `init_db()` runs)

---

### `PATCH /api/profile`

**Source:** [`backend/app/api/profile.py:34`](../backend/app/api/profile.py#L34)

Update one or more profile fields. All fields are optional; only provided fields are written.

**Request body**
```json
{
  "name": "XHL",
  "timezone": "Asia/Shanghai",
  "daily_plan_time": "08:00",
  "weekly_review_day": "sunday"
}
```

| Field | Type | Notes |
|---|---|---|
| `name` | `string \| null` | Display name |
| `timezone` | `string \| null` | IANA timezone string (e.g. `"Asia/Shanghai"`) |
| `daily_plan_time` | `string \| null` | `"HH:MM"` 24-hour format |
| `weekly_review_day` | `string \| null` | Lowercase weekday name (e.g. `"sunday"`) |

**Response** `200` — updated profile object (same shape as GET).

---

### `POST /api/profile/onboarding`

**Source:** [`backend/app/api/profile.py:46`](../backend/app/api/profile.py#L46)

Save first-run onboarding: writes profile preferences and stores annual goals into the user model. Idempotent — safe to call again if the wizard is re-completed.

**Request body**
```json
{
  "name": "XHL",
  "timezone": "Asia/Shanghai",
  "daily_plan_time": "08:00",
  "weekly_review_day": "sunday",
  "annual_goals": [
    "Ship two products that people pay for",
    "Read 24 books",
    "Run a half marathon"
  ]
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | `string` | Yes | Trimmed |
| `timezone` | `string` | Yes | IANA timezone |
| `daily_plan_time` | `string` | Yes | `"HH:MM"` |
| `weekly_review_day` | `string` | Yes | Lowercase weekday |
| `annual_goals` | `string[]` | Yes | Three Anchor Questions answers; stored in `user_model.annual_goals` |

**Response** `200` — updated profile object.

---

## Goals

### `GET /api/goals`

**Source:** [`backend/app/api/goals.py:61`](../backend/app/api/goals.py#L61)

Return all goals for the local user.

**Response** `200` — array of goal objects:
```json
[
  {
    "id": "uuid",
    "user_id": "local",
    "domain": "work",
    "horizon": "year",
    "text": "Ship two products that people pay for",
    "progress": 0.5,
    "target_val": null,
    "current_val": null,
    "unit": null,
    "note": null,
    "status": "active",
    "sort_order": 0,
    "priority": 2,
    "created_at": "2026-03-01T00:00:00"
  }
]
```

**Domains:** `work`, `family`, `financial`, `learning`
**Horizons:** `year`, `month`, `week`

---

### `POST /api/goals`

**Source:** [`backend/app/api/goals.py:66`](../backend/app/api/goals.py#L66)

Create a goal.

**Request body**
```json
{
  "domain": "work",
  "horizon": "year",
  "text": "Ship two products that people pay for",
  "progress": 0.0,
  "target_val": null,
  "current_val": null,
  "unit": null,
  "note": null,
  "sort_order": 0,
  "priority": 2
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `domain` | `string` | Yes | One of `work \| family \| financial \| learning` |
| `horizon` | `string` | Yes | One of `year \| month \| week` |
| `text` | `string` | Yes | Goal description |
| `progress` | `float` | No | 0.0–1.0; default `0` |
| `target_val` | `float \| null` | No | Numeric target (e.g. `12` for 12 books) |
| `current_val` | `float \| null` | No | Current numeric value |
| `unit` | `string \| null` | No | Unit label (e.g. `"books"`) |
| `note` | `string \| null` | No | Optional annotation |
| `sort_order` | `int` | No | Display ordering; default `0` |
| `priority` | `int` | No | 1 (low) – 3 (high); default `2` |

**Response** `201` — created goal object.

---

### `PATCH /api/goals/{goal_id}`

**Source:** [`backend/app/api/goals.py:83`](../backend/app/api/goals.py#L83)

Update a goal. Only non-null provided fields are written.

**Path parameters**

| Param | Type | Notes |
|---|---|---|
| `goal_id` | `string` | UUID of the goal |

**Request body** — all fields optional:
```json
{
  "text": "Updated goal text",
  "progress": 0.75,
  "target_val": 12,
  "current_val": 9,
  "unit": "books",
  "note": "On track",
  "status": "active",
  "priority": 3
}
```

**Response** `200` — updated goal object.

**Errors**
- `404` — goal not found or belongs to a different user

---

### `POST /api/goals/parse/preview`

**Source:** [`backend/app/api/goals.py:154`](../backend/app/api/goals.py#L154)

Parse a natural language message into goal suggestions using the LLM. Returns a preview list — **does not save anything**. The caller should display the preview and then call `/parse/confirm` with user-approved items.

**Request body**
```json
{ "message": "I want to run a half marathon by June and read 2 books per month" }
```

**Response** `200`
```json
{
  "items": [
    {
      "action": "create",
      "goal_id": null,
      "domain": "learning",
      "horizon": "month",
      "new_text": "Read 2 books",
      "note": null,
      "priority": 2,
      "progress": null,
      "current_val": null,
      "target_val": 2,
      "unit": "books"
    },
    {
      "action": "create",
      "goal_id": null,
      "domain": "work",
      "horizon": "year",
      "new_text": "Run a half marathon by June",
      "note": null,
      "priority": 2,
      "progress": null,
      "current_val": null,
      "target_val": null,
      "unit": null
    }
  ]
}
```

`action` is `"create"` or `"update"`. For `"update"`, `goal_id` matches an existing goal's UUID.

**Errors**
- `422` — LLM returned unparseable JSON
- `503` — LLM API unavailable

---

### `POST /api/goals/parse/confirm`

**Source:** [`backend/app/api/goals.py:210`](../backend/app/api/goals.py#L210)

Persist the user-confirmed items from a preview. Items may have been edited by the user between preview and confirm.

**Request body**
```json
{
  "items": [
    {
      "action": "create",
      "goal_id": null,
      "domain": "learning",
      "horizon": "month",
      "new_text": "Read 2 books",
      "note": null,
      "priority": 2,
      "progress": null,
      "current_val": null,
      "target_val": 2,
      "unit": "books"
    }
  ]
}
```

Items with invalid `domain`/`horizon` values or empty `new_text` are silently skipped.

**Response** `200`
```json
{ "saved": [ /* array of saved/updated goal objects */ ] }
```

---

## Dashboard

### `GET /api/dashboard/stats`

**Source:** [`backend/app/api/dashboard.py:9`](../backend/app/api/dashboard.py#L9)

Return summary statistics for the dashboard header.

**Response** `200`
```json
{
  "total_reflections": 42,
  "goals_by_horizon": {
    "year": 4,
    "month": 6,
    "week": 8
  },
  "active_goals": 18
}
```

Exact fields depend on [`backend/app/db/repositories/goals.py:get_dashboard_stats`](../backend/app/db/repositories/goals.py).

---

## Telegram Webhook (Phase 6 only)

### `POST /webhook/telegram`

**Source:** [`backend/app/api/telegram.py:14`](../backend/app/api/telegram.py#L14)

Only registered when `TELEGRAM_ENABLED=true`. Receives updates from the Telegram Bot API.

**Auth:** `X-Telegram-Bot-Api-Secret-Token` header must match `TELEGRAM_WEBHOOK_SECRET`. Returns `403` otherwise.

**Idempotency:** Each `update_id` is written to `telegram_processed_updates` (Supabase). A duplicate `update_id` (23505 unique violation) is silently dropped with `200`. This prevents Telegram retries from being processed twice.

**Response** `200`
```json
{ "ok": true }
```

Always returns `200` on valid requests. Returning non-200 causes Telegram to retry — the idempotency table handles that case.
