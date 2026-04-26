"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { createReflection } from "@/lib/api";

export function ReflectionInput() {
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await createReflection(text.trim());
      setText("");
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save reflection");
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      <p
        style={{
          fontFamily: "JetBrains Mono, monospace",
          fontSize: "11px",
          fontWeight: 600,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "var(--text-muted)",
        }}
      >
        Reflection
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="What's on your mind? What did you do, decide, or notice today?"
        rows={4}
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
        <Button
          variant="primary"
          size="sm"
          onClick={handleSubmit}
          disabled={saving || !text.trim()}
        >
          {saving ? "Saving..." : saved ? "Saved ✓" : "Save reflection"}
        </Button>
        <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
          ⌘ + Enter
        </span>
      </div>
      {error && (
        <p style={{ fontSize: "13px", color: "var(--danger, #ef4444)" }}>{error}</p>
      )}
    </div>
  );
}
