"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { updateProfile } from "@/lib/api";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

interface CoachingSectionProps {
  dailyPlanTime: string;
  weeklyReviewDay: string;
}

export function CoachingSection({
  dailyPlanTime: initialTime,
  weeklyReviewDay: initialDay,
}: CoachingSectionProps) {
  const [planTime, setPlanTime] = useState(initialTime);
  const [reviewDay, setReviewDay] = useState(initialDay);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await updateProfile({ daily_plan_time: planTime, weekly_review_day: reviewDay }).catch(() => null);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <h2
        style={{
          fontFamily: "General Sans, sans-serif",
          fontWeight: 600,
          fontSize: "16px",
          color: "var(--text-primary)",
        }}
      >
        Coaching
      </h2>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
        <div>
          <label
            htmlFor="plan-time"
            style={{ fontSize: "13px", color: "var(--text-muted)", display: "block", marginBottom: 6 }}
          >
            Daily check-in time
          </label>
          <input
            id="plan-time"
            type="time"
            value={planTime}
            onChange={(e) => setPlanTime(e.target.value)}
            style={{
              padding: "var(--space-2) var(--space-3)",
              backgroundColor: "var(--surface-2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)",
              color: "var(--text-primary)",
              fontSize: "14px",
              fontFamily: "JetBrains Mono, monospace",
              outline: "none",
            }}
          />
        </div>

        <div>
          <label
            htmlFor="review-day"
            style={{ fontSize: "13px", color: "var(--text-muted)", display: "block", marginBottom: 6 }}
          >
            Weekly review day
          </label>
          <select
            id="review-day"
            value={reviewDay}
            onChange={(e) => setReviewDay(e.target.value)}
            style={{
              padding: "var(--space-2) var(--space-3)",
              backgroundColor: "var(--surface-2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)",
              color: "var(--text-primary)",
              fontSize: "14px",
              fontFamily: "inherit",
              outline: "none",
              cursor: "pointer",
            }}
          >
            {DAYS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      <Button variant="primary" size="sm" onClick={handleSave} disabled={saving} style={{ alignSelf: "flex-start" }}>
        {saving ? "Saving..." : saved ? "Saved ✓" : "Save preferences"}
      </Button>
    </section>
  );
}
