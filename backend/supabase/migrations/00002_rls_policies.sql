-- Migration 00002: Row Level Security policies
-- All user data tables are scoped to the authenticated user via auth.uid()
-- telegram_processed_updates is exempt (system table, service role only)

-- ─────────────────────────────────────────
-- profiles
-- ─────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "profiles_insert_own" ON profiles
  FOR INSERT WITH CHECK (id = auth.uid());

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "profiles_delete_own" ON profiles
  FOR DELETE USING (id = auth.uid());

-- ─────────────────────────────────────────
-- reflections
-- ─────────────────────────────────────────
ALTER TABLE reflections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "reflections_select_own" ON reflections
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "reflections_insert_own" ON reflections
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "reflections_update_own" ON reflections
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "reflections_delete_own" ON reflections
  FOR DELETE USING (user_id = auth.uid());

-- ─────────────────────────────────────────
-- user_model
-- ─────────────────────────────────────────
ALTER TABLE user_model ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_model_select_own" ON user_model
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "user_model_insert_own" ON user_model
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "user_model_update_own" ON user_model
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "user_model_delete_own" ON user_model
  FOR DELETE USING (user_id = auth.uid());

-- ─────────────────────────────────────────
-- commitments
-- ─────────────────────────────────────────
ALTER TABLE commitments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "commitments_select_own" ON commitments
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "commitments_insert_own" ON commitments
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "commitments_update_own" ON commitments
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "commitments_delete_own" ON commitments
  FOR DELETE USING (user_id = auth.uid());

-- telegram_processed_updates: no RLS — service role access only
