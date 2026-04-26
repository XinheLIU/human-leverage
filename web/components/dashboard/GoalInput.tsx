"use client";

import React, { useState } from "react";
import { confirmGoals, previewGoals } from "@/lib/api";
import type { Goal, ParsedGoalItem } from "@/lib/api";

const DOMAIN_LABELS: Record<string, string> = {
  work: "Work",
  family: "Family",
  financial: "Financial",
  learning: "Learning",
};

const HORIZON_LABELS: Record<string, string> = {
  year: "Year",
  month: "Month",
  week: "Week",
};

const PRIORITY_LABELS: Record<number, string> = { 1: "P1", 2: "P2", 3: "P3" };
const PRIORITY_COLORS: Record<number, string> = {
  1: "var(--error)",
  2: "var(--amber)",
  3: "var(--text-muted)",
};
const PRIORITY_BG: Record<number, string> = {
  1: "var(--error-dim)",
  2: "var(--amber-dim)",
  3: "var(--surface-3)",
};

type PreviewItem = ParsedGoalItem & { selected: boolean };

export function GoalInput({ onGoalsUpdated }: { onGoalsUpdated: (goals: Goal[]) => void }) {
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"input" | "preview">("input");
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState<PreviewItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleParse = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setParsing(true);
    setError(null);
    try {
      const { items: parsed } = await previewGoals(trimmed);
      if (parsed.length === 0) {
        setError("Couldn't extract any goals — try being more specific about domain and horizon.");
        return;
      }
      setItems(parsed.map((item) => ({ ...item, selected: true })));
      setPhase("preview");
    } catch {
      setError("Could not parse goals — try again.");
    } finally {
      setParsing(false);
    }
  };

  const handleConfirm = async () => {
    const selected = items.filter((i) => i.selected);
    if (selected.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      const { saved } = await confirmGoals(selected);
      onGoalsUpdated(saved);
      setText("");
      setItems([]);
      setPhase("input");
    } catch {
      setError("Could not save goals — try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setPhase("input");
    setItems([]);
    setError(null);
  };

  const toggleItem = (idx: number) => {
    setItems((prev) => prev.map((item, i) => i === idx ? { ...item, selected: !item.selected } : item));
  };

  const setPriority = (idx: number, priority: number) => {
    setItems((prev) => prev.map((item, i) => i === idx ? { ...item, priority } : item));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleParse();
  };

  const selectedCount = items.filter((i) => i.selected).length;

  if (phase === "preview") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: "var(--space-2)" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "var(--space-2)" }}>
            <p style={labelStyle}>Review goals</p>
            <span style={{ fontSize: "11px", color: "var(--text-disabled)", fontFamily: "Instrument Sans, sans-serif" }}>
              AI suggested priorities · uncheck to skip · adjust P1/P2/P3 as needed
            </span>
          </div>
          <button type="button" onClick={handleCancel} style={ghostBtnStyle}>
            ← back
          </button>
        </div>

        {/* Preview list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          {items.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "var(--space-3)",
                padding: "var(--space-2) var(--space-3)",
                borderRadius: "var(--radius-sm)",
                backgroundColor: item.selected ? "var(--surface-2)" : "transparent",
                border: `1px solid ${item.selected ? "var(--border)" : "transparent"}`,
                opacity: item.selected ? 1 : 0.4,
                transition: "opacity 150ms ease-out, background-color 150ms ease-out",
              }}
            >
              {/* Checkbox */}
              <input
                type="checkbox"
                checked={item.selected}
                onChange={() => toggleItem(idx)}
                style={{ marginTop: 3, accentColor: "var(--amber)", flexShrink: 0, cursor: "pointer" }}
              />

              {/* Domain · Horizon badge */}
              <span style={badgeStyle}>
                {DOMAIN_LABELS[item.domain] ?? item.domain} · {HORIZON_LABELS[item.horizon] ?? item.horizon}
              </span>

              {/* Goal text */}
              <span style={{ flex: 1, fontSize: "13px", color: "var(--text-primary)", fontFamily: "Instrument Sans, sans-serif", lineHeight: 1.4 }}>
                {item.new_text}
                {item.note && (
                  <span style={{ display: "block", fontSize: "11px", color: "var(--text-muted)", fontFamily: "JetBrains Mono, monospace", marginTop: 2 }}>
                    {item.note}
                  </span>
                )}
              </span>

              {/* Priority selector */}
              <div style={{ display: "flex", gap: 3, flexShrink: 0 }}>
                {[1, 2, 3].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => item.selected && setPriority(idx, p)}
                    disabled={!item.selected}
                    style={{
                      padding: "2px 7px",
                      borderRadius: "var(--radius-full)",
                      border: "none",
                      fontFamily: "JetBrains Mono, monospace",
                      fontSize: "10px",
                      fontWeight: 700,
                      cursor: item.selected ? "pointer" : "default",
                      backgroundColor: item.priority === p ? PRIORITY_BG[p] : "transparent",
                      color: item.priority === p ? PRIORITY_COLORS[p] : "var(--text-disabled)",
                      transition: "background-color 100ms, color 100ms",
                    }}
                  >
                    {PRIORITY_LABELS[p]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Action row */}
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={saving || selectedCount === 0}
            style={{
              padding: "6px 16px",
              backgroundColor: saving || selectedCount === 0 ? "var(--surface-3)" : "var(--amber)",
              color: saving || selectedCount === 0 ? "var(--text-disabled)" : "#0f0f0f",
              border: "none",
              borderRadius: "var(--radius-sm)",
              fontFamily: "JetBrains Mono, monospace",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              cursor: saving || selectedCount === 0 ? "default" : "pointer",
            }}
          >
            {saving ? "Saving…" : `Add ${selectedCount} goal${selectedCount !== 1 ? "s" : ""} to dashboard`}
          </button>
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            {selectedCount} of {items.length} selected
          </span>
        </div>

        {error && <p style={{ fontSize: "12px", color: "var(--error)" }}>{error}</p>}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: "var(--space-3)" }}>
        <p style={labelStyle}>Set goals by typing</p>
        <span style={{ fontSize: "11px", color: "var(--text-disabled)", fontFamily: "Instrument Sans, sans-serif" }}>
          e.g. "My work goal this year is to ship to 50 users" · "This week I need to finish the API docs"
        </span>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Describe your goals in plain language. The AI will match them to the right domain and horizon."
        rows={3}
        style={{
          width: "100%",
          padding: "var(--space-3)",
          backgroundColor: "var(--surface-2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-sm)",
          color: "var(--text-primary)",
          fontSize: "14px",
          fontFamily: "inherit",
          lineHeight: 1.6,
          resize: "vertical",
          outline: "none",
        }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
        <button
          type="button"
          onClick={handleParse}
          disabled={parsing || !text.trim()}
          style={{
            padding: "6px 16px",
            backgroundColor: parsing || !text.trim() ? "var(--surface-3)" : "var(--amber)",
            color: parsing || !text.trim() ? "var(--text-disabled)" : "#0f0f0f",
            border: "none",
            borderRadius: "var(--radius-sm)",
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            cursor: parsing || !text.trim() ? "default" : "pointer",
          }}
        >
          {parsing ? "Parsing…" : "Parse goals"}
        </button>
        <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>⌘ + Enter</span>
      </div>

      {error && <p style={{ fontSize: "12px", color: "var(--error)" }}>{error}</p>}
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontFamily: "JetBrains Mono, monospace",
  fontSize: "10px",
  fontWeight: 600,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: "var(--text-muted)",
  margin: 0,
};

const badgeStyle: React.CSSProperties = {
  fontFamily: "JetBrains Mono, monospace",
  fontSize: "10px",
  fontWeight: 600,
  color: "var(--amber)",
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  flexShrink: 0,
  paddingTop: 2,
};

const ghostBtnStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "var(--text-muted)",
  fontFamily: "JetBrains Mono, monospace",
  fontSize: "10px",
  fontWeight: 600,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  cursor: "pointer",
  padding: 0,
};
