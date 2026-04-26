import type { Reflection } from "@/lib/api";

interface ReflectionListProps {
  reflections: Reflection[];
}

export function ReflectionList({ reflections }: ReflectionListProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
      <p
        style={{
          fontFamily: "JetBrains Mono, monospace",
          fontSize: "11px",
          fontWeight: 600,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "var(--text-muted)",
          marginBottom: "var(--space-2)",
        }}
      >
        Recent reflections
      </p>
      {reflections.map((r) => (
        <div
          key={r.id}
          style={{
            padding: "var(--space-3)",
            backgroundColor: "var(--surface-2)",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border)",
          }}
        >
          <p
            style={{
              fontSize: "14px",
              color: "var(--text-primary)",
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {r.text}
          </p>
          <p
            style={{
              fontSize: "12px",
              color: "var(--text-muted)",
              marginTop: "var(--space-1)",
              fontFamily: "JetBrains Mono, monospace",
            }}
          >
            {new Date(r.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      ))}
    </div>
  );
}
