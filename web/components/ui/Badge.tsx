import React from "react";

type BadgeVariant = "amber" | "success" | "error" | "warning" | "neutral";

const badgeStyles: Record<BadgeVariant, React.CSSProperties> = {
  amber: {
    backgroundColor: "var(--amber-dim)",
    color: "var(--amber)",
  },
  success: {
    backgroundColor: "var(--success-dim)",
    color: "var(--success)",
  },
  error: {
    backgroundColor: "var(--error-dim)",
    color: "var(--error)",
  },
  warning: {
    backgroundColor: "var(--warning-dim)",
    color: "var(--warning)",
  },
  neutral: {
    backgroundColor: "var(--surface-2)",
    color: "var(--text-muted)",
  },
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
}

export function Badge({ variant = "neutral", children }: BadgeProps) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: "var(--radius-full)",
        fontSize: "11px",
        fontWeight: 600,
        fontFamily: "JetBrains Mono, monospace",
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        lineHeight: 1.6,
        ...badgeStyles[variant],
      }}
    >
      {children}
    </span>
  );
}
