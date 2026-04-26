"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

interface NavItemProps {
  href: string;
  label: string;
  icon: React.ReactNode;
  locked?: boolean;
  lockPhase?: string; // e.g. "Phase 2a"
}

export function NavItem({ href, label, icon, locked, lockPhase }: NavItemProps) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(href + "/");

  if (locked) {
    return (
      <div
        title={lockPhase ? `Unlocks in ${lockPhase}` : "Coming soon"}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-3)",
          padding: "var(--space-2) var(--space-3)",
          borderRadius: "var(--radius-md)",
          opacity: 0.35,
          cursor: "not-allowed",
          userSelect: "none",
          color: "var(--text-muted)",
          fontSize: "13px",
          fontWeight: 500,
        }}
      >
        <span style={{ width: 18, height: 18, flexShrink: 0 }}>{icon}</span>
        <span className="nav-label">{label}</span>
        <span
          style={{ marginLeft: "auto", fontSize: 10, opacity: 0.7 }}
          aria-label="Locked"
        >
          🔒
        </span>
      </div>
    );
  }

  return (
    <Link
      href={href}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space-3)",
        padding: "var(--space-2) var(--space-3)",
        borderRadius: "var(--radius-md)",
        textDecoration: "none",
        fontSize: "13px",
        fontWeight: 500,
        color: isActive ? "var(--amber)" : "var(--text-secondary)",
        backgroundColor: isActive ? "var(--amber-dim)" : "transparent",
        transition: "background-color 150ms ease-out, color 150ms ease-out",
      }}
    >
      <span style={{ width: 18, height: 18, flexShrink: 0 }}>{icon}</span>
      <span className="nav-label">{label}</span>
    </Link>
  );
}
