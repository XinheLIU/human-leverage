"use client";

import { useState } from "react";

const BASE = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

export function NudgeTrigger() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [type, setType] = useState<"daily" | "weekly">("daily");

  const trigger = async () => {
    setState("loading");
    try {
      const res = await fetch(`${BASE}/api/nudges/trigger?nudge_type=${type}`, {
        method: "POST",
      });
      if (!res.ok) throw new Error(await res.text());
      setState("done");
      setTimeout(() => setState("idle"), 3000);
    } catch {
      setState("error");
      setTimeout(() => setState("idle"), 3000);
    }
  };

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <div>
        <h2
          style={{
            fontFamily: "General Sans, sans-serif",
            fontWeight: 600,
            fontSize: "16px",
            color: "var(--text-primary)",
            marginBottom: "var(--space-1)",
          }}
        >
          Coaching
        </h2>
        <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
          Manually trigger a nudge or weekly review without waiting for the scheduler.
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
        {/* Type toggle */}
        <div
          style={{
            display: "flex",
            gap: 2,
            backgroundColor: "var(--surface-2)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: 3,
          }}
        >
          {(["daily", "weekly"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: "11px",
                fontWeight: 600,
                textTransform: "capitalize",
                letterSpacing: "0.03em",
                padding: "4px 10px",
                borderRadius: "var(--radius-sm)",
                border: "none",
                cursor: "pointer",
                backgroundColor: type === t ? "var(--surface-3)" : "transparent",
                color: type === t ? "var(--text-primary)" : "var(--text-muted)",
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Trigger button */}
        <button
          onClick={trigger}
          disabled={state === "loading"}
          style={{
            fontFamily: "Instrument Sans, sans-serif",
            fontWeight: 600,
            fontSize: "13px",
            padding: "7px 16px",
            borderRadius: "var(--radius-sm)",
            border: "none",
            cursor: state === "loading" ? "not-allowed" : "pointer",
            backgroundColor:
              state === "done"
                ? "var(--success)"
                : state === "error"
                ? "var(--error)"
                : "var(--amber)",
            color: "#0f0f0f",
            opacity: state === "loading" ? 0.7 : 1,
            transition: "background 200ms ease-out",
          }}
        >
          {state === "loading"
            ? "Generating…"
            : state === "done"
            ? "✓ Done — check dashboard"
            : state === "error"
            ? "Failed — check backend"
            : `Generate ${type} nudge`}
        </button>
      </div>
    </section>
  );
}
