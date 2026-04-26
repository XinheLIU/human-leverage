import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  // If already authenticated, redirect to coach
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? "";
  const telegramLink = botUsername
    ? `https://t.me/${botUsername}`
    : "https://telegram.org";

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--bg)",
        color: "var(--text-primary)",
        fontFamily: "Instrument Sans, sans-serif",
      }}
    >
      {/* Nav */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "var(--space-5) var(--space-8)",
          borderBottom: "1px solid var(--border)",
          maxWidth: 1200,
          margin: "0 auto",
        }}
      >
        <span
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "13px",
            fontWeight: 600,
            letterSpacing: "0.05em",
            color: "var(--amber)",
          }}
        >
          HL
        </span>

        <div style={{ display: "flex", gap: "var(--space-4)", alignItems: "center" }}>
          {user ? (
            <Link
              href="/coach"
              style={{
                fontSize: "14px",
                color: "var(--text-secondary)",
                textDecoration: "none",
              }}
            >
              Open app →
            </Link>
          ) : (
            <a
              href={telegramLink}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "var(--space-2)",
                padding: "var(--space-3) var(--space-4)",
                backgroundColor: "var(--amber)",
                color: "#0f0f0f",
                borderRadius: "var(--radius-sm)",
                fontSize: "13px",
                fontWeight: 600,
                textDecoration: "none",
                transition: "background-color 150ms ease-out",
              }}
            >
              Start in Telegram
            </a>
          )}
        </div>
      </nav>

      {/* Auth error banner */}
      {params.error && (
        <div
          style={{
            backgroundColor: "rgba(239, 68, 68, 0.1)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            borderRadius: "var(--radius-sm)",
            padding: "var(--space-3) var(--space-5)",
            margin: "var(--space-5) auto",
            maxWidth: 560,
            fontSize: "13px",
            color: "#fca5a5",
          }}
        >
          Authentication error: {params.error}
        </div>
      )}

      {/* Hero */}
      <section
        style={{
          maxWidth: 760,
          margin: "0 auto",
          padding: "80px var(--space-8) 64px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "var(--amber)",
            marginBottom: "var(--space-5)",
          }}
        >
          Ambient Coaching OS
        </p>

        <h1
          style={{
            fontFamily: "General Sans, sans-serif",
            fontWeight: 700,
            fontSize: "clamp(36px, 6vw, 60px)",
            lineHeight: 1.1,
            letterSpacing: "-0.04em",
            color: "var(--text-primary)",
            marginBottom: "var(--space-6)",
          }}
        >
          Close your
          <br />
          <span style={{ color: "var(--amber)" }}>Think-Do gap.</span>
        </h1>

        <p
          style={{
            fontSize: "18px",
            lineHeight: 1.6,
            color: "var(--text-secondary)",
            maxWidth: 520,
            margin: "0 auto var(--space-10)",
          }}
        >
          A coaching system that lives in Telegram. Daily nudges that know your
          goals, weekly reviews that surface what matters, and a knowledge base
          that compounds over time.
        </p>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "var(--space-3)",
          }}
        >
          <a
            href={telegramLink}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "var(--space-2)",
              padding: "14px 32px",
              backgroundColor: "var(--amber)",
              color: "#0f0f0f",
              borderRadius: "var(--radius-sm)",
              fontSize: "15px",
              fontWeight: 700,
              textDecoration: "none",
              letterSpacing: "-0.01em",
              transition: "background-color 150ms ease-out",
            }}
          >
            Start in Telegram →
          </a>
          {user && (
            <Link
              href="/coach"
              style={{
                fontSize: "13px",
                color: "var(--text-muted)",
                textDecoration: "none",
              }}
            >
              or open your dashboard
            </Link>
          )}
        </div>
      </section>

      {/* What it does */}
      <section
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 var(--space-8) 80px",
        }}
      >
        <div
          className="landing-editorial-grid"
          style={{
            borderTop: "1px solid var(--border)",
            paddingTop: "var(--space-10)",
            display: "grid",
            gap: "var(--space-4)",
          }}
        >
          <article
            style={{
              backgroundColor: "var(--surface-1)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-xl)",
              padding: "var(--space-8)",
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-6)",
              minHeight: 320,
            }}
            className="editorial-lead"
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              <p
                style={{
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "var(--amber)",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                }}
              >
                01 / Daily Loop
              </p>
              <h2
                style={{
                  fontFamily: "General Sans, sans-serif",
                  fontWeight: 700,
                  fontSize: "clamp(24px, 3vw, 34px)",
                  color: "var(--text-primary)",
                  letterSpacing: "-0.03em",
                  lineHeight: 1.08,
                }}
              >
                A war-room view of what you said mattered, what you actually did, and where you’re slipping.
              </h2>
            </div>

            <p
              style={{
                fontSize: "15px",
                lineHeight: 1.7,
                color: "var(--text-secondary)",
                maxWidth: 520,
              }}
            >
              Human-Leverage pulls your reflections, commitments, and recent drift into one place so the next nudge is grounded in your actual behavior, not a generic productivity script.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: "var(--space-3)",
                marginTop: "auto",
              }}
              className="editorial-metrics"
            >
              {[
                { label: "Signal", value: "Daily" },
                { label: "Context", value: "Reflections" },
                { label: "Memory", value: "Compounding" },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  style={{
                    backgroundColor: "var(--surface-2)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-lg)",
                    padding: "var(--space-4)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "var(--space-2)",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "JetBrains Mono, monospace",
                      fontSize: "10px",
                      fontWeight: 600,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    {label}
                  </span>
                  <span
                    style={{
                      fontFamily: "JetBrains Mono, monospace",
                      fontSize: "22px",
                      fontWeight: 600,
                      color: "var(--amber)",
                      textShadow: "var(--amber-glow)",
                    }}
                  >
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </article>

          {[
            {
              label: "02 / Weekly Review",
              title: "A letter from the week you actually lived.",
              body: "Structured reviews surface what shipped, what you avoided, and what deserves to carry forward. The cadence stays analytical, not sentimental.",
            },
            {
              label: "03 / Memory",
              title: "Your reflections become retrieval, not residue.",
              body: "Each note is embedded into a growing context layer, so the system gets sharper as your history deepens instead of resetting every morning.",
            },
          ].map(({ label, title, body }) => (
            <article
              key={label}
              style={{
                backgroundColor: "var(--surface-1)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)",
                padding: "var(--space-6)",
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-3)",
                minHeight: 152,
              }}
              className="editorial-side"
            >
              <p
                style={{
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "var(--amber)",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                }}
              >
                {label}
              </p>
              <h3
                style={{
                  fontFamily: "General Sans, sans-serif",
                  fontWeight: 600,
                  fontSize: "18px",
                  color: "var(--text-primary)",
                  letterSpacing: "-0.02em",
                  lineHeight: 1.2,
                }}
              >
                {title}
              </h3>
              <p
                style={{
                  fontSize: "14px",
                  lineHeight: 1.65,
                  color: "var(--text-secondary)",
                }}
              >
                {body}
              </p>
            </article>
          ))}

          <article
            style={{
              backgroundColor: "var(--amber-dim)",
              border: "1px solid var(--amber-border)",
              borderRadius: "var(--radius-lg)",
              padding: "var(--space-6)",
              display: "grid",
              gap: "var(--space-4)",
            }}
            className="editorial-footer"
          >
            <p
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: "11px",
                fontWeight: 600,
                color: "var(--amber)",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              Operating Principle
            </p>
            <p
              style={{
                fontFamily: "General Sans, sans-serif",
                fontSize: "18px",
                fontWeight: 600,
                letterSpacing: "-0.02em",
                lineHeight: 1.3,
                color: "var(--text-primary)",
                maxWidth: 720,
              }}
            >
              The point is not more self-tracking. The point is pressure, clarity, and enough memory to stop repeating the same week.
            </p>
          </article>
        </div>

        <style>{`
          .landing-editorial-grid {
            grid-template-columns: minmax(0, 1.65fr) minmax(280px, 0.9fr);
            align-items: stretch;
          }

          .editorial-lead {
            grid-row: span 2;
          }

          .editorial-footer {
            grid-column: 1 / -1;
          }

          @media (max-width: 900px) {
            .landing-editorial-grid {
              grid-template-columns: 1fr;
            }

            .editorial-lead {
              grid-row: auto;
              min-height: unset;
            }
          }

          @media (max-width: 640px) {
            .editorial-metrics {
              grid-template-columns: 1fr !important;
            }
          }
        `}</style>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: "1px solid var(--border)",
          padding: "var(--space-6) var(--space-8)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          maxWidth: 1200,
          margin: "0 auto",
          flexWrap: "wrap",
          gap: "var(--space-3)",
        }}
      >
        <p
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "11px",
            color: "var(--text-muted)",
            letterSpacing: "0.05em",
          }}
        >
          © {new Date().getFullYear()} Human-Leverage
        </p>
        <div style={{ display: "flex", gap: "var(--space-5)" }}>
          <Link
            href="/privacy"
            style={{ fontSize: "13px", color: "var(--text-muted)", textDecoration: "none", padding: "var(--space-3) 0", display: "inline-block" }}
          >
            Privacy
          </Link>
        </div>
      </footer>
    </div>
  );
}
