"use client";

import { CoachEmptyState } from "@/components/coach/CoachEmptyState";
import { InsightCard } from "@/components/coach/InsightCard";
import { ReflectionInput } from "@/components/coach/ReflectionInput";
import { StatCard } from "@/components/dashboard/StatCard";
import { GoalDomainGrid } from "@/components/dashboard/GoalDomainGrid";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import {
  getDashboardStats,
  getGoals,
  getLatestNudge,
  getProfile,
} from "@/lib/api";
import {
  getNotificationPermission,
  markNudgeSeen,
  requestNotificationPermission,
  startNudgePolling,
} from "@/lib/nudge-notifications";
import React, { useEffect, useRef, useState } from "react";

export default function DashboardPage() {
  const reflectionRef = useRef<HTMLDivElement>(null);

  const [profile, setProfile] = useState<Awaited<ReturnType<typeof getProfile>> | null>(null);
  const [nudge, setNudge] = useState<Awaited<ReturnType<typeof getLatestNudge>> | null>(null);
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getDashboardStats>> | null>(null);
  const [goals, setGoals] = useState<Awaited<ReturnType<typeof getGoals>>>([]);
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [notifPermission, setNotifPermission] = useState<ReturnType<typeof getNotificationPermission>>("default");

  useEffect(() => {
    setNotifPermission(getNotificationPermission());

    Promise.all([
      getProfile().catch(() => null),
      getLatestNudge().catch(() => null),
      getDashboardStats().catch(() => null),
      getGoals().catch(() => []),
    ])
      .then(([p, n, s, g]) => {
        setProfile(p);
        const resolvedNudge = n && "id" in n ? n : null;
        setNudge(resolvedNudge);
        setStats(s);
        setGoals(g);
        // Show onboarding if name is still the default seed value
        if (p && p.name === "You") setShowOnboarding(true);
        // Mark the nudge visible on page load as already seen (don't re-notify on refresh)
        if (resolvedNudge && "id" in resolvedNudge) {
          markNudgeSeen(resolvedNudge.id);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  // Start polling for new nudges when permission is granted
  useEffect(() => {
    if (notifPermission !== "granted") return;
    const stop = startNudgePolling(
      async () => {
        const n = await getLatestNudge().catch(() => null);
        return n && "id" in n ? { id: n.id, message: n.message } : null;
      },
      (newNudge) => {
        setNudge(newNudge as typeof nudge);
      }
    );
    return stop;
  }, [notifPermission]);

  const handleOnboardingComplete = (completedName: string) => {
    setShowOnboarding(false);
    setProfile((prev) => prev ? { ...prev, name: completedName } : prev);
  };

  const handleEnableNotifications = async () => {
    const perm = await requestNotificationPermission();
    setNotifPermission(perm);
  };

  const scrollToReflection = () => {
    reflectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    reflectionRef.current?.querySelector("textarea")?.focus();
  };

  if (loading) {
    return (
      <div style={{ color: "var(--text-muted)", fontSize: "13px", paddingTop: "var(--space-8)" }}>
        Loading…
      </div>
    );
  }

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

  return (
    <>
    {showOnboarding && <OnboardingWizard onComplete={handleOnboardingComplete} />}
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-8)" }}>
      {!profile && (
        <div
          role="status"
          style={{
            padding: "var(--space-4)",
            backgroundColor: "var(--surface-2)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            fontSize: "13px",
            color: "var(--text-secondary)",
            fontFamily: "Instrument Sans, sans-serif",
          }}
        >
          Could not load profile data from the API. Start the backend (
          <code style={{ fontSize: "12px", color: "var(--text-primary)" }}>
            uv run uvicorn app.main:app --reload --port 8000
          </code>
          ) and confirm{" "}
          <code style={{ fontSize: "12px", color: "var(--text-primary)" }}>{backendUrl}</code> matches{" "}
          <code style={{ fontSize: "12px", color: "var(--text-primary)" }}>NEXT_PUBLIC_BACKEND_URL</code>.
        </div>
      )}
      {/* Eyebrow + greeting */}
      <div>
        <p
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "var(--amber)",
            marginBottom: "var(--space-1)",
          }}
        >
          Today · {today}
        </p>
        {profile?.name && (
          <h1
            style={{
              fontFamily: "General Sans, sans-serif",
              fontWeight: 700,
              fontSize: "22px",
              letterSpacing: "-0.02em",
              color: "var(--text-primary)",
            }}
          >
            Morning, {profile.name.split(" ")[0]}.
          </h1>
        )}
      </div>

      {/* Notification permission prompt */}
      {notifPermission === "default" && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "var(--space-3) var(--space-4)",
            backgroundColor: "var(--surface-2)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            gap: "var(--space-4)",
          }}
        >
          <p
            style={{
              fontSize: "13px",
              color: "var(--text-secondary)",
              fontFamily: "Instrument Sans, sans-serif",
              margin: 0,
            }}
          >
            Enable desktop notifications so your daily nudge arrives without refreshing.
          </p>
          <button
            type="button"
            onClick={handleEnableNotifications}
            style={{
              flexShrink: 0,
              padding: "6px 14px",
              backgroundColor: "var(--amber)",
              color: "#0f0f0f",
              border: "none",
              borderRadius: "var(--radius-sm)",
              fontFamily: "JetBrains Mono, monospace",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Enable
          </button>
        </div>
      )}

      {/* Stat cards row */}
      {stats && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "var(--space-4)",
          }}
          className="stat-grid"
        >
          <StatCard
            label="Think-Do Ratio"
            value={stats.think_do_ratio.toFixed(2)}
            subtext={
              stats.think_do_ratio < 0.3
                ? "↑ more doing this week"
                : stats.think_do_ratio > 0.7
                ? "↓ more thinking this week"
                : "balanced"
            }
            isHero
          />
          <StatCard
            label="Goal Alignment"
            value={`${stats.alignment_pct}%`}
            subtext="goals with progress"
            subtextColor="var(--success)"
          />
          <StatCard
            label="Active Goals"
            value={String(stats.active_goals)}
            subtext="across 4 domains"
          />
          <StatCard
            label="Streak"
            value={`${stats.streak_days}d`}
            subtext={stats.streak_is_personal_best ? "personal best" : "keep going"}
            subtextColor={stats.streak_is_personal_best ? "var(--success)" : undefined}
          />
        </div>
      )}

      {/* AI Coach insight */}
      {profile?.bot_blocked ? (
        <CoachEmptyState botBlocked />
      ) : nudge ? (
        <InsightCard
          text={nudge.message}
          nudgeType={nudge.nudge_type}
          date={new Date(nudge.sent_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
          onReflect={scrollToReflection}
        />
      ) : (
        <CoachEmptyState dailyPlanTime={profile?.daily_plan_time?.slice(0, 5) ?? "08:00"} />
      )}

      {/* Goals by domain */}
      {goals.length > 0 && <GoalDomainGrid goals={goals} />}

      {/* Reflection input */}
      <div ref={reflectionRef} style={{ paddingBottom: "var(--space-8)" }}>
        <h2
          style={{
            fontFamily: "General Sans, sans-serif",
            fontWeight: 600,
            fontSize: "15px",
            color: "var(--text-primary)",
            marginBottom: "var(--space-4)",
          }}
        >
          Add a reflection
        </h2>
        <ReflectionInput />
      </div>

      <style>{`
        @media (max-width: 1023px) {
          .stat-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 480px) {
          .stat-grid { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </div>
    </>
  );
}
