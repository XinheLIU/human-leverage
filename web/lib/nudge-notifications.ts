/**
 * Browser Notification API for nudge delivery.
 * Polls the backend every 60s and fires a desktop notification when a new nudge arrives.
 */

const LAST_SEEN_KEY = "hl_last_seen_nudge_id";
const POLL_INTERVAL_MS = 60_000;

export function getNotificationPermission(): NotificationPermission | "unsupported" {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission | "unsupported"> {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  if (Notification.permission === "granted") return "granted";
  return Notification.requestPermission();
}

export function getLastSeenNudgeId(): string | null {
  try {
    return localStorage.getItem(LAST_SEEN_KEY);
  } catch {
    return null;
  }
}

export function markNudgeSeen(nudgeId: string): void {
  try {
    localStorage.setItem(LAST_SEEN_KEY, nudgeId);
  } catch {
    // ignore
  }
}

export function fireNudgeNotification(message: string): void {
  if (typeof window === "undefined" || Notification.permission !== "granted") return;
  new Notification("Human-Leverage · Coach", {
    body: message.length > 120 ? message.slice(0, 117) + "…" : message,
    icon: "/favicon.ico",
    tag: "nudge", // replaces previous nudge notification if still showing
  });
}

/**
 * Start polling for new nudges. Returns a cleanup function.
 * Fires a notification if the nudge ID differs from the last seen ID.
 */
export function startNudgePolling(
  fetchLatestNudge: () => Promise<{ id: string; message: string } | null>,
  onNewNudge: (nudge: { id: string; message: string }) => void
): () => void {
  const check = async () => {
    try {
      const nudge = await fetchLatestNudge();
      if (!nudge) return;

      const lastSeen = getLastSeenNudgeId();
      if (nudge.id !== lastSeen) {
        markNudgeSeen(nudge.id);
        onNewNudge(nudge);
        fireNudgeNotification(nudge.message);
      }
    } catch {
      // silently ignore poll errors
    }
  };

  const timer = setInterval(check, POLL_INTERVAL_MS);
  // Don't run immediately on start — the page already fetches on mount.

  return () => clearInterval(timer);
}
