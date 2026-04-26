"use client";

import React from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const styles: Record<Variant, React.CSSProperties> = {
  primary: {
    backgroundColor: "var(--amber)",
    color: "#0f0f0f",
    border: "none",
    fontWeight: 600,
  },
  secondary: {
    backgroundColor: "var(--surface-2)",
    color: "var(--text-primary)",
    border: "1px solid var(--border)",
    fontWeight: 500,
  },
  ghost: {
    backgroundColor: "transparent",
    color: "var(--text-secondary)",
    border: "none",
    fontWeight: 400,
  },
  danger: {
    backgroundColor: "var(--error-dim)",
    color: "var(--error)",
    border: "1px solid rgba(239,68,68,0.2)",
    fontWeight: 500,
  },
};

const sizeStyles: Record<Size, React.CSSProperties> = {
  sm: { padding: "6px 12px", fontSize: "13px" },
  md: { padding: "8px 16px", fontSize: "14px" },
  lg: { padding: "10px 20px", fontSize: "15px" },
};

export function Button({
  variant = "secondary",
  size = "md",
  children,
  style,
  ...props
}: ButtonProps) {
  return (
    <button
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        borderRadius: "var(--radius-sm)",
        cursor: "pointer",
        fontFamily: "inherit",
        lineHeight: 1,
        transition: "opacity 80ms ease-out, background-color 80ms ease-out",
        minHeight: "44px", // a11y: 44px touch target
        ...styles[variant],
        ...sizeStyles[size],
        ...style,
      }}
      onMouseEnter={(e) => {
        if (variant === "primary") {
          (e.currentTarget as HTMLButtonElement).style.backgroundColor =
            "var(--amber-hover)";
        } else if (variant !== "ghost") {
          (e.currentTarget as HTMLButtonElement).style.opacity = "0.85";
        } else {
          (e.currentTarget as HTMLButtonElement).style.backgroundColor =
            "var(--surface-2)";
        }
      }}
      onMouseLeave={(e) => {
        const btn = e.currentTarget as HTMLButtonElement;
        if (variant === "primary") {
          btn.style.backgroundColor = "var(--amber)";
        } else if (variant !== "ghost") {
          btn.style.opacity = "1";
        } else {
          btn.style.backgroundColor = "transparent";
        }
      }}
      {...props}
    >
      {children}
    </button>
  );
}
