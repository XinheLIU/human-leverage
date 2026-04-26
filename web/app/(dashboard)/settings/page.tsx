import { AccountSection } from "@/components/settings/AccountSection";
import { CoachingSection } from "@/components/settings/CoachingSection";
import { NudgeTrigger } from "@/components/settings/NudgeTrigger";
import { Button } from "@/components/ui/Button";
import { getProfile } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const profile = await getProfile().catch(() => null);

  const dailyPlanTime =
    typeof profile?.daily_plan_time === "string"
      ? profile.daily_plan_time.slice(0, 5) // strip seconds
      : "08:00";

  return (
    <div style={{ maxWidth: 560 }}>
      {/* Page header */}
      <div style={{ marginBottom: "var(--space-10)" }}>
        <p
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "var(--amber)",
            marginBottom: "var(--space-2)",
          }}
        >
          Settings
        </p>
        <h1
          style={{
            fontFamily: "General Sans, sans-serif",
            fontWeight: 700,
            fontSize: "28px",
            letterSpacing: "-0.03em",
            color: "var(--text-primary)",
          }}
        >
          Your preferences
        </h1>
      </div>

      {/* Sections */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-10)",
        }}
      >
        <AccountSection
          name={profile?.name ?? null}
          timezone={profile?.timezone ?? "UTC"}
        />

        <div style={{ borderTop: "1px solid var(--border)" }} />

        <CoachingSection
          dailyPlanTime={dailyPlanTime}
          weeklyReviewDay={profile?.weekly_review_day ?? "Sunday"}
        />

        <div style={{ borderTop: "1px solid var(--border)" }} />

        <NudgeTrigger />

        <div style={{ borderTop: "1px solid var(--border)" }} />

        {/* Data section */}
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <h2
            style={{
              fontFamily: "General Sans, sans-serif",
              fontWeight: 600,
              fontSize: "16px",
              color: "var(--text-primary)",
            }}
          >
            Data
          </h2>
          <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
            Export all your reflections, insights, commitments, and user model as JSON.
          </p>
          <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap" }}>
            <Button variant="secondary" size="sm">
              Export all data
            </Button>
            <Button variant="danger" size="sm">
              Delete account
            </Button>
          </div>
          <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            Account deletion removes all data within 30 days.
          </p>
        </section>
      </div>
    </div>
  );
}
