"use client";

import { useEffect, useState } from "react";
import { type Theme, getActiveTheme, getStoredTheme, toggleTheme } from "@/lib/theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [source, setSource] = useState<"system" | "manual">("system");

  useEffect(() => {
    setTheme(getActiveTheme());
    setSource(getStoredTheme() ? "manual" : "system");

    const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");
    const syncSystemTheme = () => {
      if (getStoredTheme()) return;
      setTheme(getActiveTheme());
      setSource("system");
    };

    mediaQuery.addEventListener("change", syncSystemTheme);
    return () => mediaQuery.removeEventListener("change", syncSystemTheme);
  }, []);

  const handleToggle = () => {
    const next = toggleTheme();
    setTheme(next);
    setSource("manual");
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "var(--space-3) 0",
      }}
    >
      <div>
        <p
          style={{
            fontSize: "14px",
            fontWeight: 500,
            color: "var(--text-primary)",
          }}
        >
          Appearance
        </p>
        <p
          style={{
            fontSize: "13px",
            color: "var(--text-muted)",
            marginTop: "2px",
          }}
        >
          {source === "system"
            ? `Following system: ${theme === "dark" ? "Dark" : "Light"}`
            : `${theme === "dark" ? "Dark" : "Light"} mode selected`}
        </p>
      </div>

      <button
        type="button"
        onClick={handleToggle}
        aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        style={{
          width: 44,
          height: 24,
          borderRadius: "var(--radius-full)",
          border: "none",
          cursor: "pointer",
          padding: 2,
          backgroundColor: theme === "dark" ? "var(--amber)" : "var(--surface-3)",
          transition: "background-color 200ms ease-out",
          position: "relative",
          flexShrink: 0,
          margin: "10px 0",
        }}
      >
        <div
          style={{
            width: 20,
            height: 20,
            borderRadius: "50%",
            backgroundColor: theme === "dark" ? "#0f0f0f" : "#ffffff",
            transform: theme === "dark" ? "translateX(20px)" : "translateX(0)",
            transition: "transform 200ms ease-out",
          }}
        />
      </button>
    </div>
  );
}
