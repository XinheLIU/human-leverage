import React from "react";
import { NavItem } from "./NavItem";

// Minimal inline SVG icons (no icon library dependency)
const DashboardIcon = () => (
  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
    <rect x="2" y="2" width="6" height="6" rx="1" />
    <rect x="10" y="2" width="6" height="6" rx="1" />
    <rect x="2" y="10" width="6" height="6" rx="1" />
    <rect x="10" y="10" width="6" height="6" rx="1" />
  </svg>
);

const AccumulateIcon = () => (
  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
    <path d="M9 2v14M2 9h14" />
    <circle cx="9" cy="9" r="2" />
  </svg>
);

const LearnIcon = () => (
  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
    <path d="M3 5l6-3 6 3-6 3-6-3z" />
    <path d="M3 9l6 3 6-3" />
    <path d="M3 13l6 3 6-3" />
  </svg>
);

const GrowIcon = () => (
  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
    <path d="M9 14V4M5 10l4-4 4 4" />
  </svg>
);

const AutomateIcon = () => (
  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
    <circle cx="9" cy="9" r="3" />
    <path d="M9 2v2M9 14v2M2 9h2M14 9h2M4.2 4.2l1.4 1.4M12.4 12.4l1.4 1.4M4.2 13.8l1.4-1.4M12.4 5.6l1.4-1.4" />
  </svg>
);

const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

export function Sidebar() {
  return (
    <>
      {/* Desktop / tablet sidebar */}
      <nav
        aria-label="Main navigation"
        className="sidebar-desktop"
        style={{
          width: "var(--sidebar-width)",
          flexShrink: 0,
          height: "100vh",
          position: "sticky",
          top: 0,
          display: "flex",
          flexDirection: "column",
          padding: "var(--space-6) var(--space-3)",
          backgroundColor: "var(--surface-1)",
          borderRight: "1px solid var(--border)",
          gap: "var(--space-1)",
        }}
      >
        {/* Logo */}
        <div
          style={{
            padding: "var(--space-2) var(--space-3)",
            marginBottom: "var(--space-4)",
          }}
        >
          <span
            style={{
              fontFamily: "General Sans, sans-serif",
              fontWeight: 700,
              fontSize: "15px",
              letterSpacing: "-0.02em",
              color: "var(--text-primary)",
            }}
          >
            human-leverage
          </span>
        </div>

        {/* Nav items */}
        <NavItem href="/coach" label="Dashboard" icon={<DashboardIcon />} />
        <NavItem
          href="/accumulate"
          label="Accumulate"
          icon={<AccumulateIcon />}
          locked
          lockPhase="Phase 2"
        />
        <NavItem
          href="/learn"
          label="Learn"
          icon={<LearnIcon />}
          locked
          lockPhase="Phase 3"
        />
        <NavItem
          href="/grow"
          label="Grow"
          icon={<GrowIcon />}
          locked
          lockPhase="Phase 4"
        />
        <NavItem
          href="/automate"
          label="Automate"
          icon={<AutomateIcon />}
          locked
          lockPhase="Phase 5"
        />

        {/* Settings + user at bottom */}
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
          <NavItem href="/settings" label="Settings" icon={<SettingsIcon />} />
        </div>
      </nav>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile navigation"
        style={{
          display: "none",
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          height: "var(--bottom-nav-height)",
          backgroundColor: "var(--surface-1)",
          borderTop: "1px solid var(--border)",
          zIndex: 100,
        }}
        className="mobile-nav"
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-around",
            alignItems: "center",
            height: "100%",
            padding: "0 var(--space-4)",
          }}
        >
          <NavItem href="/coach" label="Dashboard" icon={<DashboardIcon />} />
          <NavItem href="/accumulate" label="Accumulate" icon={<AccumulateIcon />} locked lockPhase="Phase 2" />
          <NavItem href="/learn" label="Learn" icon={<LearnIcon />} locked lockPhase="Phase 3" />
          <NavItem href="/grow" label="Grow" icon={<GrowIcon />} locked lockPhase="Phase 4" />
          <NavItem href="/settings" label="Settings" icon={<SettingsIcon />} />
        </div>
      </nav>

      <style>{`
        @media (max-width: 767px) {
          .mobile-nav { display: block !important; }
          .sidebar-desktop { display: none !important; }
        }
        @media (min-width: 768px) and (max-width: 1023px) {
          /* Tablet: icon-only sidebar */
          nav.sidebar-desktop {
            width: var(--sidebar-icon-width) !important;
          }
          .nav-label { display: none; }
        }
      `}</style>
    </>
  );
}
