-- Migration 00003: Indexes and SQL functions

-- ─────────────────────────────────────────
-- Indexes
-- ─────────────────────────────────────────

-- pgvector IVFFlat index for approximate nearest-neighbor search on reflections
-- lists = 100 is suitable for Phase 1 scale (<10k rows)
-- Rebuild with HNSW (CREATE INDEX ... USING hnsw) if latency degrades at scale
CREATE INDEX reflections_embedding_idx ON reflections
  USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Scheduler looks up users by telegram_user_id on every incoming message
CREATE INDEX profiles_telegram_user_id_idx ON profiles (telegram_user_id);

-- Scheduler skips bot_blocked users — partial index for efficiency
CREATE INDEX profiles_active_idx ON profiles (id) WHERE bot_blocked = FALSE;

-- ─────────────────────────────────────────
-- TTL cleanup for idempotency table
-- ─────────────────────────────────────────
-- Called by pg_cron (manual setup in Supabase dashboard — see README)
-- cron.schedule('cleanup-processed-updates', '0 2 * * *', 'SELECT cleanup_processed_updates();')
CREATE OR REPLACE FUNCTION cleanup_processed_updates() RETURNS void AS $$
  DELETE FROM telegram_processed_updates
  WHERE processed_at < NOW() - INTERVAL '7 days';
$$ LANGUAGE SQL;

-- ─────────────────────────────────────────
-- Vector similarity search (RLS-safe)
-- ─────────────────────────────────────────
-- SECURITY INVOKER: runs as the calling user, so RLS on reflections applies.
-- If this were SECURITY DEFINER it would bypass RLS and leak cross-user data.
--
-- Call via supabase-py: client.rpc("match_reflections", {...})
-- with a user-scoped JWT (see app/db/supabase.py get_user_client())
CREATE OR REPLACE FUNCTION match_reflections(
  query_embedding VECTOR(1536),
  match_count INT DEFAULT 20,
  match_threshold FLOAT DEFAULT 0.6
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  text TEXT,
  created_at TIMESTAMPTZ,
  similarity FLOAT
)
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    r.id,
    r.user_id,
    r.text,
    r.created_at,
    1 - (r.embedding <=> query_embedding) AS similarity
  FROM reflections r
  WHERE 1 - (r.embedding <=> query_embedding) > match_threshold
  ORDER BY r.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
