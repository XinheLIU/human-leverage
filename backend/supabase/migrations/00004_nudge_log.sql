-- Migration 00004: Nudge log for displaying coaching messages on dashboard
-- Stores the most recent daily nudge and weekly review per user for display in web UI.

CREATE TABLE nudge_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  nudge_type TEXT NOT NULL CHECK (nudge_type IN ('daily', 'weekly')),
  sent_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: users see only their own nudges
ALTER TABLE nudge_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "nudge_log_select_own" ON nudge_log
  FOR SELECT USING (user_id = auth.uid());

-- No INSERT/UPDATE/DELETE policies for users — written only by service role (scheduler)

-- Index for fast latest-nudge lookup per user
CREATE INDEX nudge_log_user_sent_at_idx ON nudge_log (user_id, sent_at DESC);
