"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/settings/ThemeToggle";
import { updateProfile } from "@/lib/api";

interface AccountSectionProps {
  name: string | null;
  timezone: string;
}

export function AccountSection({
  name: initialName,
  timezone: initialTimezone,
}: AccountSectionProps) {
  const [name, setName] = useState(initialName ?? "");
  const [timezone, setTimezone] = useState(initialTimezone);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await updateProfile({ name: name.trim() || undefined, timezone }).catch(() => null);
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
        Account
      </h2>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
        <div>
          <label
            htmlFor="name"
            style={{ fontSize: "13px", color: "var(--text-muted)", display: "block", marginBottom: 6 }}
          >
            Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            style={{
              width: "100%",
              maxWidth: 320,
              padding: "var(--space-2) var(--space-3)",
              backgroundColor: "var(--surface-2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)",
              color: "var(--text-primary)",
              fontSize: "14px",
              fontFamily: "inherit",
            }}
          />
        </div>

        <div>
          <label
            htmlFor="timezone"
            style={{ fontSize: "13px", color: "var(--text-muted)", display: "block", marginBottom: 6 }}
          >
            Timezone
          </label>
          <input
            id="timezone"
            type="text"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            placeholder="e.g. Asia/Shanghai"
            style={{
              width: "100%",
              maxWidth: 320,
              padding: "var(--space-2) var(--space-3)",
              backgroundColor: "var(--surface-2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)",
              color: "var(--text-primary)",
              fontSize: "14px",
              fontFamily: "inherit",
            }}
          />
        </div>

        <div style={{ borderTop: "1px solid var(--border)", paddingTop: "var(--space-3)", maxWidth: 320 }}>
          <ThemeToggle />
        </div>
      </div>

      <Button variant="primary" size="sm" onClick={handleSave} disabled={saving} style={{ alignSelf: "flex-start" }}>
        {saving ? "Saving..." : saved ? "Saved ✓" : "Save changes"}
      </Button>
    </section>
  );
}
