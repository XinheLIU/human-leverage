"use client";

import React from "react";

interface InsightCardProps {
  text: string;
  date?: string;
  nudgeType?: string;
  onReflect?: () => void;
}

export function InsightCard({ text, date, nudgeType = "daily", onReflect }: InsightCardProps) {
  // Bold text between ** markers → amber highlight
  const renderText = (raw: string) => {
    const parts = raw.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong
            key={i}
            style={{ color: "var(--amber)", fontWeight: 600 }}
          >
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <div
      role="article"
      aria-label="Coach insight"
      style={{
        backgroundColor: "var(--surface-2)",
        border: "1px solid var(--amber-border)",
        borderRadius: "var(--radius-lg)",
        padding: "var(--space-5)",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-2)",
          marginBottom: "var(--space-4)",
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
          }}
        >
          {/* Amber dot */}
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: "var(--amber)",
            }}
          />
        </div>
        <span
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "10px",
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "var(--amber)",
          }}
        >
          AI Coach · {nudgeType === "weekly" ? "Weekly Insight" : "Daily Nudge"}
        </span>
        {date && (
          <span
            style={{
              marginLeft: "auto",
              fontFamily: "JetBrains Mono, monospace",
              fontSize: "11px",
              color: "var(--text-muted)",
            }}
          >
            {date}
          </span>
        )}
      </div>

      {/* Coaching text */}
      <p
        style={{
          fontSize: "13px",
          lineHeight: 1.7,
          color: "var(--text-primary)",
          fontFamily: "Instrument Sans, sans-serif",
          whiteSpace: "pre-wrap",
        }}
      >
        {renderText(text)}
      </p>

      {/* Actions */}
      <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
        <button
          onClick={onReflect}
          style={{
            fontFamily: "Instrument Sans, sans-serif",
            fontWeight: 600,
            fontSize: "13px",
            padding: "7px 16px",
            borderRadius: "var(--radius-sm)",
            border: "none",
            backgroundColor: "var(--amber)",
            color: "#0f0f0f",
            cursor: "pointer",
          }}
        >
          Reflect now
        </button>
        <button
          style={{
            fontFamily: "Instrument Sans, sans-serif",
            fontWeight: 500,
            fontSize: "13px",
            padding: "7px 16px",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border)",
            backgroundColor: "transparent",
            color: "var(--text-secondary)",
            cursor: "pointer",
          }}
        >
          Snooze
        </button>
      </div>
    </div>
  );
}
