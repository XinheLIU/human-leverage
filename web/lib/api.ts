/**
 * Backend API client — Phase 1 local-first.
 * All data comes from the FastAPI backend at NEXT_PUBLIC_BACKEND_URL.
 */

const BASE = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

const DEFAULT_FETCH_TIMEOUT_MS = 12_000;

function requestTimeoutSignal(ms: number): AbortSignal | undefined {
  if (typeof AbortSignal === "undefined" || !("timeout" in AbortSignal)) return undefined;
  return AbortSignal.timeout(ms);
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const timeoutSignal =
    init?.signal === undefined ? requestTimeoutSignal(DEFAULT_FETCH_TIMEOUT_MS) : undefined;

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    ...(timeoutSignal ? { signal: timeoutSignal } : {}),
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${path} → ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

// ── Profile ─────────────────────────────────────────────────────────────────

export type Profile = {
  id: string;
  name: string;
  timezone: string;
  daily_plan_time: string;
  weekly_review_day: string;
  bot_blocked: number; // 0 | 1 in SQLite
};

export function getProfile(): Promise<Profile> {
  return apiFetch<Profile>("/api/profile");
}

export function updateProfile(patch: Partial<Pick<Profile, "name" | "daily_plan_time" | "weekly_review_day" | "timezone">>): Promise<Profile> {
  return apiFetch<Profile>("/api/profile", {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export function completeOnboarding(data: {
  name: string;
  timezone: string;
  daily_plan_time: string;
  weekly_review_day: string;
  annual_goals: string[];
}): Promise<Profile> {
  return apiFetch<Profile>("/api/profile/onboarding", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ── Nudges ───────────────────────────────────────────────────────────────────

export type Nudge = {
  id: string;
  message: string;
  nudge_type: string;
  sent_at: string;
};

export function getLatestNudge(): Promise<Nudge | Record<string, never>> {
  return apiFetch<Nudge | Record<string, never>>("/api/nudges/latest");
}

// ── Reflections ──────────────────────────────────────────────────────────────

export type Reflection = {
  id: string;
  text: string;
  created_at: string;
};

export function getReflections(limit = 50): Promise<Reflection[]> {
  return apiFetch<Reflection[]>(`/api/reflections?limit=${limit}`);
}

export function createReflection(text: string): Promise<Reflection> {
  return apiFetch<Reflection>("/api/reflections", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

// ── Goals ─────────────────────────────────────────────────────────────────────

export type GoalDomain = "work" | "family" | "financial" | "learning";
export type GoalHorizon = "year" | "month" | "week";

export type Goal = {
  id: string;
  domain: GoalDomain;
  horizon: GoalHorizon;
  text: string;
  progress: number; // 0–100
  target_val: number | null;
  current_val: number | null;
  unit: string | null;
  note: string | null;
  status: string;
  sort_order: number;
  priority: number; // 1=P1, 2=P2, 3=P3
};

export type ParsedGoalItem = {
  action: "create" | "update";
  goal_id: string | null;
  domain: GoalDomain;
  horizon: GoalHorizon;
  new_text: string;
  note: string | null;
  priority: number;
  progress: number | null;
  current_val: number | null;
  target_val: number | null;
  unit: string | null;
};

export function createGoal(
  goal: Pick<Goal, "domain" | "horizon" | "text"> &
    Partial<Pick<Goal, "progress" | "target_val" | "current_val" | "unit" | "note" | "sort_order" | "priority">>
): Promise<Goal> {
  return apiFetch<Goal>("/api/goals", {
    method: "POST",
    body: JSON.stringify(goal),
  });
}

export function getGoals(): Promise<Goal[]> {
  return apiFetch<Goal[]>("/api/goals");
}

export function previewGoals(message: string): Promise<{ items: ParsedGoalItem[] }> {
  return apiFetch<{ items: ParsedGoalItem[] }>("/api/goals/parse/preview", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
}

export function confirmGoals(items: ParsedGoalItem[]): Promise<{ saved: Goal[] }> {
  return apiFetch<{ saved: Goal[] }>("/api/goals/parse/confirm", {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}

export function updateGoal(
  id: string,
  patch: Partial<Pick<Goal, "text" | "progress" | "target_val" | "current_val" | "unit" | "note" | "status" | "priority">>
): Promise<Goal> {
  return apiFetch<Goal>(`/api/goals/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

// ── Dashboard stats ───────────────────────────────────────────────────────────

export type DashboardStats = {
  think_do_ratio: number;
  alignment_pct: number;
  active_goals: number;
  streak_days: number;
  streak_is_personal_best: boolean;
};

export function getDashboardStats(): Promise<DashboardStats> {
  return apiFetch<DashboardStats>("/api/dashboard/stats");
}
