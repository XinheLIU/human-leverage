"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { createGoal, getGoals, updateGoal } from "@/lib/api";
import type { Goal, GoalDomain, GoalHorizon } from "@/lib/api";
import { GoalInput } from "@/components/dashboard/GoalInput";

const DOMAIN_CONFIG: Record<
  GoalDomain,
  { label: string; emoji: string; color: string; progressColor: string }
> = {
  work: {
    label: "Work",
    emoji: "🛠️",
    color: "rgba(96,165,250,0.15)",
    progressColor: "#60a5fa",
  },
  family: {
    label: "Family",
    emoji: "🏡",
    color: "rgba(34,197,94,0.15)",
    progressColor: "#22c55e",
  },
  financial: {
    label: "Financial",
    emoji: "💰",
    color: "rgba(232,160,32,0.15)",
    progressColor: "#e8a020",
  },
  learning: {
    label: "Learning",
    emoji: "📚",
    color: "rgba(192,132,252,0.15)",
    progressColor: "#c084fc",
  },
};

const HORIZONS: GoalHorizon[] = ["year", "month", "week"];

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

type GoalDraft = {
  text: string;
  progress: string;
  current_val: string;
  target_val: string;
  unit: string;
  note: string;
  priority: number;
};

function createDraft(goal: Goal): GoalDraft {
  return {
    text: goal.text,
    progress: String(Math.round(goal.progress)),
    current_val: goal.current_val === null ? "" : String(goal.current_val),
    target_val: goal.target_val === null ? "" : String(goal.target_val),
    unit: goal.unit ?? "",
    note: goal.note ?? "",
    priority: goal.priority ?? 2,
  };
}

function parseOptionalNumber(value: string): number | null {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function ProgressBar({
  value,
  color,
}: {
  value: number;
  color: string;
}) {
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{
        height: 3,
        backgroundColor: "var(--surface-3)",
        borderRadius: "var(--radius-full)",
        overflow: "hidden",
        marginTop: "var(--space-2)",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${Math.min(value, 100)}%`,
          backgroundColor: color,
          borderRadius: "var(--radius-full)",
          transition: "width 600ms ease-out",
        }}
      />
    </div>
  );
}

function GoalRow({
  goal,
  color,
  editing,
  draft,
  saving,
  error,
  onEdit,
  onCancel,
  onSave,
  onDraftChange,
}: {
  goal: Goal;
  color: string;
  editing: boolean;
  draft: GoalDraft | null;
  saving: boolean;
  error: string | null;
  onEdit: (goal: Goal) => void;
  onCancel: () => void;
  onSave: (goal: Goal) => Promise<void>;
  onDraftChange: (field: keyof GoalDraft, value: string) => void;
}) {
  const subtext = () => {
    if (goal.current_val !== null && goal.target_val !== null && goal.unit) {
      return `${goal.unit}${goal.current_val.toLocaleString()} / ${goal.unit}${goal.target_val.toLocaleString()}`;
    }
    if (goal.current_val !== null && goal.target_val !== null) {
      return `${goal.current_val} / ${goal.target_val}${goal.unit ? " " + goal.unit : ""}`;
    }
    if (goal.note) return goal.note;
    if (goal.progress > 0) return `${Math.round(goal.progress)}%`;
    return "Not started";
  };

  return (
    <div
      style={{
        padding: "var(--space-3)",
        borderRadius: "var(--radius-md)",
        backgroundColor: "var(--surface-1)",
        border: "1px solid var(--border-subtle)",
      }}
    >
      {editing && draft ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-2)",
          }}
        >
          <textarea
            value={draft.text}
            onChange={(e) => onDraftChange("text", e.target.value)}
            rows={3}
            style={{
              width: "100%",
              resize: "vertical",
              padding: "var(--space-2) var(--space-3)",
              backgroundColor: "var(--surface-1)",
              border: "1px solid var(--amber-border)",
              borderRadius: "var(--radius-sm)",
              color: "var(--text-primary)",
              fontSize: "13px",
              fontFamily: "inherit",
              lineHeight: 1.5,
            }}
          />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "var(--space-2)",
            }}
          >
            <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={editorLabelStyle}>Progress %</span>
              <input
                type="number"
                min={0}
                max={100}
                value={draft.progress}
                onChange={(e) => onDraftChange("progress", e.target.value)}
                style={editorInputStyle}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={editorLabelStyle}>Unit</span>
              <input
                type="text"
                value={draft.unit}
                onChange={(e) => onDraftChange("unit", e.target.value)}
                placeholder="%, $, books"
                style={editorInputStyle}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={editorLabelStyle}>Current</span>
              <input
                type="number"
                value={draft.current_val}
                onChange={(e) => onDraftChange("current_val", e.target.value)}
                style={editorInputStyle}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={editorLabelStyle}>Target</span>
              <input
                type="number"
                value={draft.target_val}
                onChange={(e) => onDraftChange("target_val", e.target.value)}
                style={editorInputStyle}
              />
            </label>
          </div>

          <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={editorLabelStyle}>Note</span>
            <input
              type="text"
              value={draft.note}
              onChange={(e) => onDraftChange("note", e.target.value)}
              placeholder="Optional context"
              style={editorInputStyle}
            />
          </label>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={editorLabelStyle}>Priority</span>
            <div style={{ display: "flex", gap: "var(--space-2)" }}>
              {[1, 2, 3].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onDraftChange("priority", String(p))}
                  style={{
                    padding: "3px 10px",
                    borderRadius: "var(--radius-full)",
                    border: "1px solid",
                    fontFamily: "JetBrains Mono, monospace",
                    fontSize: "10px",
                    fontWeight: 700,
                    cursor: "pointer",
                    borderColor: draft.priority === p ? PRIORITY_COLORS[p] : "var(--border)",
                    backgroundColor: draft.priority === p ? PRIORITY_BG[p] : "transparent",
                    color: draft.priority === p ? PRIORITY_COLORS[p] : "var(--text-muted)",
                  }}
                >
                  {PRIORITY_LABELS[p]}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p style={{ fontSize: "12px", color: "var(--error)" }}>
              {error}
            </p>
          )}

          <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
            <Button
              variant="primary"
              size="sm"
              onClick={() => void onSave(goal)}
              disabled={saving || draft.text.trim().length === 0}
            >
              {saving ? "Saving..." : "Save"}
            </Button>
            <Button variant="ghost" size="sm" onClick={onCancel} disabled={saving}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Priority badge + text row */}
          <div style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-2)", marginBottom: "var(--space-1)" }}>
            {goal.priority != null && (
              <span
                style={{
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: "9px",
                  fontWeight: 700,
                  padding: "2px 5px",
                  borderRadius: "var(--radius-full)",
                  backgroundColor: PRIORITY_BG[goal.priority] ?? "var(--surface-3)",
                  color: PRIORITY_COLORS[goal.priority] ?? "var(--text-muted)",
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                {PRIORITY_LABELS[goal.priority] ?? "P2"}
              </span>
            )}
            <p
              style={{
                fontSize: "13px",
                color: "var(--text-primary)",
                fontFamily: "Instrument Sans, sans-serif",
                lineHeight: 1.4,
                margin: 0,
              }}
            >
              {goal.text}
            </p>
          </div>
          <ProgressBar value={goal.progress} color={color} />
          <span
            style={{
              fontSize: "11px",
              fontFamily: "JetBrains Mono, monospace",
              color: "var(--text-muted)",
              display: "block",
              marginTop: "var(--space-1)",
            }}
          >
            {subtext()}
          </span>
          <button
            type="button"
            onClick={() => onEdit(goal)}
            style={{
              marginTop: "var(--space-2)",
              padding: 0,
              border: "none",
              background: "transparent",
              color: "var(--amber)",
              fontFamily: "JetBrains Mono, monospace",
              fontSize: "10px",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              cursor: "pointer",
              alignSelf: "flex-start",
            }}
          >
            Edit
          </button>
        </>
      )}
    </div>
  );
}

const editorLabelStyle: React.CSSProperties = {
  fontFamily: "JetBrains Mono, monospace",
  fontSize: "10px",
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "var(--text-muted)",
};

const editorInputStyle: React.CSSProperties = {
  width: "100%",
  padding: "var(--space-2) var(--space-3)",
  backgroundColor: "var(--surface-1)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)",
  color: "var(--text-primary)",
  fontSize: "13px",
  fontFamily: "inherit",
};

function EmptyGoalRow({ horizon }: { horizon: GoalHorizon }) {
  const label = horizon === "year" ? "yearly" : horizon === "month" ? "monthly" : "weekly";

  return (
    <div
      style={{
        padding: "var(--space-3)",
        borderRadius: "var(--radius-md)",
        backgroundColor: "var(--surface-1)",
        border: "1px dashed var(--border)",
      }}
    >
      <span
        style={{
          display: "block",
          fontFamily: "JetBrains Mono, monospace",
          fontSize: "9px",
          fontWeight: 600,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "var(--text-disabled)",
          marginBottom: "var(--space-2)",
        }}
      >
        {horizon}
      </span>
      <p
        style={{
          fontSize: "13px",
          color: "var(--text-secondary)",
          fontFamily: "Instrument Sans, sans-serif",
          lineHeight: 1.4,
          marginBottom: "var(--space-1)",
        }}
      >
        No {label} goal yet.
      </p>
      <span
        style={{
          fontSize: "11px",
          fontFamily: "JetBrains Mono, monospace",
          color: "var(--text-disabled)",
        }}
      >
        Create one for this horizon below.
      </span>
    </div>
  );
}

function DomainCard({
  domain,
  goals,
  activeHorizon,
  editingGoalId,
  draft,
  savingGoalId,
  errorGoalId,
  creatingKey,
  onEdit,
  onCancel,
  onSave,
  onDraftChange,
  onAddGoal,
}: {
  domain: GoalDomain;
  goals: Goal[];
  activeHorizon: GoalHorizon;
  editingGoalId: string | null;
  draft: GoalDraft | null;
  savingGoalId: string | null;
  errorGoalId: string | null;
  creatingKey: string | null;
  onEdit: (goal: Goal) => void;
  onCancel: () => void;
  onSave: (goal: Goal) => Promise<void>;
  onDraftChange: (field: keyof GoalDraft, value: string) => void;
  onAddGoal: (domain: GoalDomain, horizon: GoalHorizon) => Promise<void>;
}) {
  const cfg = DOMAIN_CONFIG[domain];
  const activeGoals = goals.filter((g) => g.horizon === activeHorizon);
  const progress =
    activeGoals.length > 0
      ? Math.round(activeGoals.reduce((sum, goal) => sum + goal.progress, 0) / activeGoals.length)
      : 0;
  const isCreating = creatingKey === `${domain}:${activeHorizon}`;

  const badgeColor =
    progress >= 70
      ? "var(--success)"
      : progress >= 40
      ? "var(--amber)"
      : "var(--error)";
  const badgeBg =
    progress >= 70
      ? "var(--success-dim)"
      : progress >= 40
      ? "var(--amber-dim)"
      : "var(--error-dim)";

  return (
    <div
      style={{
        backgroundColor: "var(--surface-2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        padding: "var(--space-4)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-3)",
      }}
    >
      {/* Domain header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: "var(--radius-sm)",
              backgroundColor: cfg.color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "14px",
            }}
          >
            {cfg.emoji}
          </div>
          <span
            style={{
              fontFamily: "General Sans, sans-serif",
              fontWeight: 600,
              fontSize: "15px",
              color: "var(--text-primary)",
            }}
          >
            {cfg.label}
          </span>
        </div>
        <span
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "11px",
            fontWeight: 600,
            color: badgeColor,
            backgroundColor: badgeBg,
            padding: "2px 7px",
            borderRadius: "var(--radius-full)",
          }}
        >
          {progress}%
        </span>
      </div>

      {activeGoals.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
          {activeGoals.map((goal) => (
            <GoalRow
              key={goal.id}
              goal={goal}
              color={cfg.progressColor}
              editing={goal.id === editingGoalId}
              draft={goal.id === editingGoalId ? draft : null}
              saving={goal.id === savingGoalId}
              error={goal.id === errorGoalId ? "Could not save goal." : null}
              onEdit={onEdit}
              onCancel={onCancel}
              onSave={onSave}
              onDraftChange={onDraftChange}
            />
          ))}
        </div>
      ) : (
        <EmptyGoalRow horizon={activeHorizon} />
      )}

      <button
        type="button"
        onClick={() => void onAddGoal(domain, activeHorizon)}
        disabled={isCreating}
        style={{
          marginTop: activeGoals.length > 0 ? "var(--space-1)" : 0,
          padding: 0,
          border: "none",
          background: "transparent",
          color: "var(--amber)",
          fontFamily: "JetBrains Mono, monospace",
          fontSize: "10px",
          fontWeight: 600,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          cursor: isCreating ? "wait" : "pointer",
          alignSelf: "flex-start",
          opacity: isCreating ? 0.7 : 1,
        }}
      >
        {isCreating ? "Adding..." : "Add"}
      </button>
    </div>
  );
}

export function GoalDomainGrid({ goals }: { goals: Goal[] }) {
  const [localGoals, setLocalGoals] = useState(goals);
  const [activeHorizon, setActiveHorizon] = useState<GoalHorizon>("month");
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [draft, setDraft] = useState<GoalDraft | null>(null);
  const [savingGoalId, setSavingGoalId] = useState<string | null>(null);
  const [errorGoalId, setErrorGoalId] = useState<string | null>(null);
  const [creatingKey, setCreatingKey] = useState<string | null>(null);

  useEffect(() => {
    setLocalGoals(goals);
  }, [goals]);

  const domains: GoalDomain[] = ["work", "family", "financial", "learning"];
  const byDomain = Object.fromEntries(
    domains.map((d) => [d, localGoals.filter((g) => g.domain === d)])
  ) as Record<GoalDomain, Goal[]>;

  const handleLuiUpdate = (updatedGoals: Goal[]) => {
    // Optimistically merge returned goals so UI updates immediately
    setLocalGoals((current) => {
      const map = new Map(current.map((g) => [g.id, g]));
      for (const g of updatedGoals) map.set(g.id, g);
      return Array.from(map.values());
    });
    // Re-fetch all goals to pick up any newly created ones not in current state
    getGoals().then(setLocalGoals).catch(() => {/* keep optimistic state */});
  };

  const handleEdit = (goal: Goal) => {
    setEditingGoalId(goal.id);
    setDraft(createDraft(goal));
    setErrorGoalId(null);
  };

  const handleCancel = () => {
    setEditingGoalId(null);
    setDraft(null);
    setErrorGoalId(null);
  };

  const handleDraftChange = (field: keyof GoalDraft, value: string) => {
    setDraft((current) => {
      if (!current) return current;
      if (field === "priority") return { ...current, priority: Number(value) };
      return { ...current, [field]: value };
    });
  };

  const handleAddGoal = async (domain: GoalDomain, horizon: GoalHorizon) => {
    const key = `${domain}:${horizon}`;
    setCreatingKey(key);

    try {
      const existing = localGoals.filter(
        (goal) => goal.domain === domain && goal.horizon === horizon
      );
      const sortOrder =
        existing.length > 0
          ? Math.max(...existing.map((goal) => goal.sort_order)) + 1
          : 0;

      const created = await createGoal({
        domain,
        horizon,
        text: "",
        sort_order: sortOrder,
      });

      setLocalGoals((current) =>
        [...current, created].sort((a, b) => {
          if (a.domain !== b.domain) return a.domain.localeCompare(b.domain);
          if (a.horizon !== b.horizon) return a.horizon.localeCompare(b.horizon);
          return a.sort_order - b.sort_order;
        })
      );
      setEditingGoalId(created.id);
      setDraft(createDraft(created));
      setErrorGoalId(null);
    } catch {
      setErrorGoalId(key);
    } finally {
      setCreatingKey(null);
    }
  };

  const handleSave = async (goal: Goal) => {
    if (!draft) return;

    const nextProgress = Number(draft.progress);
    if (!draft.text.trim() || !Number.isFinite(nextProgress)) {
      setErrorGoalId(goal.id);
      return;
    }

    setSavingGoalId(goal.id);
    setErrorGoalId(null);

    try {
      const updated = await updateGoal(goal.id, {
        text: draft.text.trim(),
        progress: Math.max(0, Math.min(100, nextProgress)),
        current_val: parseOptionalNumber(draft.current_val),
        target_val: parseOptionalNumber(draft.target_val),
        unit: draft.unit.trim() || null,
        note: draft.note.trim() || null,
        priority: Math.max(1, Math.min(3, draft.priority)),
      });

      setLocalGoals((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
      setEditingGoalId(null);
      setDraft(null);
    } catch {
      setErrorGoalId(goal.id);
    } finally {
      setSavingGoalId(null);
    }
  };

  return (
    <section>
      {/* Section header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "var(--space-4)",
        }}
      >
        <h2
          style={{
            fontFamily: "General Sans, sans-serif",
            fontWeight: 600,
            fontSize: "15px",
            letterSpacing: "-0.01em",
            color: "var(--text-primary)",
          }}
        >
          Goals by Domain
        </h2>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-3)",
            flexWrap: "wrap",
          }}
        >
          {editingGoalId && (
            <span
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: "10px",
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--amber)",
              }}
            >
              Editing goal
            </span>
          )}
          <div
            style={{
              display: "flex",
              gap: 2,
              backgroundColor: "var(--surface-2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
              padding: 3,
            }}
          >
            {HORIZONS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setActiveHorizon(h)}
                aria-pressed={activeHorizon === h}
                style={{
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: "11px",
                  fontWeight: 600,
                  textTransform: "capitalize",
                  letterSpacing: "0.03em",
                  padding: "4px 10px",
                  borderRadius: "var(--radius-sm)",
                  border: "none",
                  cursor: "pointer",
                  transition: "background 150ms ease-out, color 150ms ease-out",
                  backgroundColor:
                    activeHorizon === h ? "var(--amber)" : "transparent",
                  color: activeHorizon === h ? "#0f0f0f" : "var(--text-muted)",
                }}
              >
                {h.charAt(0).toUpperCase() + h.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p
        style={{
          fontSize: "13px",
          color: "var(--text-secondary)",
          marginBottom: "var(--space-4)",
          maxWidth: 640,
        }}
      >
        View and edit goals for one horizon at a time. Switch between year,
        month, and week to focus the domain cards on the planning layer you are
        updating now.
      </p>

      {/* Domain cards grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "var(--space-4)",
        }}
        className="goal-grid"
      >
        {domains.map((domain) => (
          <DomainCard
            key={domain}
            domain={domain}
            goals={byDomain[domain]}
            activeHorizon={activeHorizon}
            editingGoalId={editingGoalId}
            draft={draft}
            savingGoalId={savingGoalId}
            errorGoalId={errorGoalId}
            creatingKey={creatingKey}
            onEdit={handleEdit}
            onCancel={handleCancel}
            onSave={handleSave}
            onDraftChange={handleDraftChange}
            onAddGoal={handleAddGoal}
          />
        ))}
      </div>

      <style>{`
        @media (max-width: 1023px) {
          .goal-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 600px) {
          .goal-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* Language-based goal input */}
      <div style={{ marginTop: "var(--space-6)", borderTop: "1px solid var(--border-subtle)", paddingTop: "var(--space-6)" }}>
        <GoalInput onGoalsUpdated={handleLuiUpdate} />
      </div>
    </section>
  );
}
