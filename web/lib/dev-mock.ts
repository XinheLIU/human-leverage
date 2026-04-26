/**
 * Dev mock data — used when NEXT_PUBLIC_DEV_BYPASS_AUTH=true
 * Replace with real Supabase data in Phase 2.
 */

export const DEV_MODE = process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true";

export const mockUser = {
  id: "00000000-0000-0000-0000-000000000001",
  email: "dev@human-leverage.app",
};

export const mockProfile = {
  id: "00000000-0000-0000-0000-000000000001",
  name: "Alex",
  timezone: "America/Los_Angeles",
  daily_plan_time: "08:00",
  weekly_review_day: "Sunday",
  bot_blocked: false,
};

export const mockNudge = {
  message: `**This week you said** you'd finish the pricing page. You haven't mentioned it since Tuesday.\n\nYou do this — you commit clearly, then go quiet when it gets uncomfortable. The discomfort is the signal, not the problem.\n\nOne thing today: open the file. Just open it.`,
  nudge_type: "daily",
  sent_at: new Date().toISOString(),
};
