"use client";

interface CoachEmptyStateProps {
  botBlocked?: boolean;
  dailyPlanTime?: string; // e.g. "08:00"
}

export function CoachEmptyState({ botBlocked = false, dailyPlanTime = "08:00" }: CoachEmptyStateProps) {
  if (botBlocked) {
    return (
      <div
        style={{
          padding: "var(--space-5)",
          backgroundColor: "var(--surface-1)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
        }}
      >
        <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
          Bot blocked. Restart the conversation in Telegram to resume coaching.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: "var(--surface-2)",
        border: "1px solid var(--amber-border)",
        borderRadius: "var(--radius-lg)",
        padding: "var(--space-5)",
        display: "flex",
        alignItems: "flex-start",
        gap: "var(--space-4)",
      }}
    >
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: "var(--radius-md)",
          backgroundColor: "var(--amber-dim)",
          border: "1px solid var(--amber-border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          marginTop: 2,
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: "var(--amber)",
          }}
        />
      </div>
      <div>
        <p
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "10px",
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "var(--amber)",
            marginBottom: "var(--space-2)",
          }}
        >
          AI Coach · Waiting
        </p>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.6 }}>
          Your coach will check in at <strong style={{ color: "var(--text-primary)" }}>{dailyPlanTime}</strong>.
          Add a reflection below to prime today&apos;s context — or trigger a nudge manually from Settings.
        </p>
      </div>
    </div>
  );
}
