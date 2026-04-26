import React from "react";

interface StatCardProps {
  label: string;
  value: string;
  subtext?: string;
  subtextColor?: string;
  isHero?: boolean; // amber glow — only the Think-Do ratio
  progressBar?: number; // 0–100, renders a progress bar below value
}

export function StatCard({
  label,
  value,
  subtext,
  subtextColor,
  isHero = false,
  progressBar,
}: StatCardProps) {
  return (
    <div
      style={{
        backgroundColor: "var(--surface-1)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        padding: "var(--space-5)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-2)",
      }}
    >
      <span
        style={{
          fontFamily: "JetBrains Mono, monospace",
          fontSize: "10px",
          fontWeight: 600,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "var(--text-muted)",
        }}
      >
        {label}
      </span>

      <span
        style={{
          fontFamily: "JetBrains Mono, monospace",
          fontSize: isHero ? "36px" : "28px",
          fontWeight: 600,
          color: isHero ? "var(--amber)" : "var(--text-primary)",
          letterSpacing: "-0.02em",
          textShadow: isHero ? "var(--amber-glow)" : "none",
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </span>

      {progressBar !== undefined && (
        <div
          role="progressbar"
          aria-valuenow={progressBar}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{
            height: 3,
            backgroundColor: "var(--surface-3)",
            borderRadius: "var(--radius-full)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${Math.min(progressBar, 100)}%`,
              backgroundColor: "var(--amber)",
              borderRadius: "var(--radius-full)",
              transition: "width 600ms ease-out",
            }}
          />
        </div>
      )}

      {subtext && (
        <span
          style={{
            fontSize: "12px",
            fontFamily: "Instrument Sans, sans-serif",
            color: subtextColor ?? "var(--text-muted)",
          }}
        >
          {subtext}
        </span>
      )}
    </div>
  );
}
