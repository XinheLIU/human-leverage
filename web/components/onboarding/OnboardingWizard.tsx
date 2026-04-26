"use client";

import React, { useState } from "react";
import { completeOnboarding } from "@/lib/api";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function detectTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
}

type Step = 1 | 2 | 3;

export function OnboardingWizard({ onComplete }: { onComplete: (name: string) => void }) {
  const [step, setStep] = useState<Step>(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [timezone] = useState(detectTimezone());
  const [nudgeTime, setNudgeTime] = useState("08:00");
  const [reviewDay, setReviewDay] = useState("Sunday");
  const [goals, setGoals] = useState(["", "", ""]);

  const handleGoalChange = (i: number, val: string) => {
    setGoals((prev) => prev.map((g, idx) => (idx === i ? val : g)));
  };

  const handleFinish = async () => {
    setSaving(true);
    setError(null);
    try {
      await completeOnboarding({
        name: name.trim(),
        timezone,
        daily_plan_time: nudgeTime,
        weekly_review_day: reviewDay,
        annual_goals: goals.filter((g) => g.trim()),
      });
      onComplete(name.trim());
    } catch {
      setError("Something went wrong. Please try again.");
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 200,
        padding: "var(--space-6)",
      }}
    >
      <div
        style={{
          backgroundColor: "var(--surface-1)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          padding: "var(--space-8)",
          maxWidth: 480,
          width: "100%",
        }}
      >
        {/* Progress dots */}
        <div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-6)" }}>
          {([1, 2, 3] as Step[]).map((s) => (
            <div
              key={s}
              style={{
                height: 3,
                flex: 1,
                borderRadius: "var(--radius-full)",
                backgroundColor: s <= step ? "var(--amber)" : "var(--surface-3)",
                transition: "background 200ms ease-out",
              }}
            />
          ))}
        </div>

        {step === 1 && (
          <StepOne name={name} setName={setName} onNext={() => name.trim() && setStep(2)} />
        )}
        {step === 2 && (
          <StepTwo
            nudgeTime={nudgeTime}
            setNudgeTime={setNudgeTime}
            reviewDay={reviewDay}
            setReviewDay={setReviewDay}
            timezone={timezone}
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
          />
        )}
        {step === 3 && (
          <StepThree
            goals={goals}
            onChange={handleGoalChange}
            onBack={() => setStep(2)}
            onFinish={handleFinish}
            saving={saving}
            error={error}
          />
        )}
      </div>
    </div>
  );
}

function StepOne({ name, setName, onNext }: {
  name: string;
  setName: (v: string) => void;
  onNext: () => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <p style={eyebrowStyle}>Step 1 of 3</p>
        <h2 style={headingStyle}>What's your name?</h2>
        <p style={subtextStyle}>Your coach will use this to greet you each morning.</p>
      </div>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onNext()}
        placeholder="Your first name"
        autoFocus
        style={inputStyle}
      />
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          type="button"
          onClick={onNext}
          disabled={!name.trim()}
          style={primaryBtnStyle(!name.trim())}
        >
          Next →
        </button>
      </div>
    </div>
  );
}

function StepTwo({ nudgeTime, setNudgeTime, reviewDay, setReviewDay, timezone, onBack, onNext }: {
  nudgeTime: string;
  setNudgeTime: (v: string) => void;
  reviewDay: string;
  setReviewDay: (v: string) => void;
  timezone: string;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <p style={eyebrowStyle}>Step 2 of 3</p>
        <h2 style={headingStyle}>When should your coach check in?</h2>
        <p style={subtextStyle}>Detected timezone: {timezone}</p>
      </div>

      <label style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
        <span style={labelStyle}>Daily nudge time</span>
        <input
          type="time"
          value={nudgeTime}
          onChange={(e) => setNudgeTime(e.target.value)}
          style={inputStyle}
        />
      </label>

      <label style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
        <span style={labelStyle}>Weekly review day</span>
        <select
          value={reviewDay}
          onChange={(e) => setReviewDay(e.target.value)}
          style={inputStyle}
        >
          {DAYS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </label>

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <button type="button" onClick={onBack} style={ghostBtnStyle}>← Back</button>
        <button type="button" onClick={onNext} style={primaryBtnStyle(false)}>Next →</button>
      </div>
    </div>
  );
}

function StepThree({ goals, onChange, onBack, onFinish, saving, error }: {
  goals: string[];
  onChange: (i: number, val: string) => void;
  onBack: () => void;
  onFinish: () => void;
  saving: boolean;
  error: string | null;
}) {
  const prompts = [
    "What's the most important thing you want to achieve in your work this year?",
    "What matters most to you personally — family, health, relationships?",
    "What skill or knowledge would change your trajectory most?",
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <div>
        <p style={eyebrowStyle}>Step 3 of 3</p>
        <h2 style={headingStyle}>Three anchor goals</h2>
        <p style={subtextStyle}>Your coach will orient every nudge around these. You can refine them later.</p>
      </div>

      {prompts.map((prompt, i) => (
        <label key={i} style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <span style={labelStyle}>{prompt}</span>
          <textarea
            value={goals[i]}
            onChange={(e) => onChange(i, e.target.value)}
            rows={2}
            placeholder="Be specific — outcomes, not tasks"
            style={{ ...inputStyle, resize: "vertical" }}
          />
        </label>
      ))}

      {error && (
        <p style={{ fontSize: "12px", color: "var(--error)", margin: 0 }}>{error}</p>
      )}

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <button type="button" onClick={onBack} disabled={saving} style={ghostBtnStyle}>← Back</button>
        <button
          type="button"
          onClick={onFinish}
          disabled={saving || goals.every((g) => !g.trim())}
          style={primaryBtnStyle(saving || goals.every((g) => !g.trim()))}
        >
          {saving ? "Saving…" : "Get started"}
        </button>
      </div>
    </div>
  );
}

const eyebrowStyle: React.CSSProperties = {
  fontFamily: "JetBrains Mono, monospace",
  fontSize: "10px",
  fontWeight: 600,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: "var(--amber)",
  marginBottom: "var(--space-1)",
};

const headingStyle: React.CSSProperties = {
  fontFamily: "General Sans, sans-serif",
  fontWeight: 700,
  fontSize: "20px",
  letterSpacing: "-0.02em",
  color: "var(--text-primary)",
  marginBottom: "var(--space-1)",
};

const subtextStyle: React.CSSProperties = {
  fontSize: "13px",
  color: "var(--text-secondary)",
  fontFamily: "Instrument Sans, sans-serif",
};

const labelStyle: React.CSSProperties = {
  fontFamily: "JetBrains Mono, monospace",
  fontSize: "10px",
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "var(--text-muted)",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "var(--space-2) var(--space-3)",
  backgroundColor: "var(--surface-2)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)",
  color: "var(--text-primary)",
  fontSize: "14px",
  fontFamily: "Instrument Sans, sans-serif",
  boxSizing: "border-box",
};

const primaryBtnStyle = (disabled: boolean): React.CSSProperties => ({
  padding: "8px 20px",
  backgroundColor: disabled ? "var(--surface-3)" : "var(--amber)",
  color: disabled ? "var(--text-disabled)" : "#0f0f0f",
  border: "none",
  borderRadius: "var(--radius-sm)",
  fontFamily: "JetBrains Mono, monospace",
  fontSize: "12px",
  fontWeight: 600,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  cursor: disabled ? "default" : "pointer",
});

const ghostBtnStyle: React.CSSProperties = {
  padding: "8px 12px",
  background: "transparent",
  border: "none",
  color: "var(--text-muted)",
  fontFamily: "JetBrains Mono, monospace",
  fontSize: "11px",
  fontWeight: 600,
  letterSpacing: "0.06em",
  cursor: "pointer",
};
