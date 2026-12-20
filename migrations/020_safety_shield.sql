-- VOXORA Safety Shield: privacy-preserving moderation log + per-debate turn lock.
-- The log stores metadata only (never the text that was checked). content_hash lets the
-- server reuse a recent decision for an identical retry instead of spending AI quota again.
CREATE TABLE IF NOT EXISTS content_moderation_logs (
  id bigserial PRIMARY KEY,
  user_id text NOT NULL DEFAULT current_setting('hatchable.user_id', true),
  debate_id bigint,
  content_type text NOT NULL,
  category text NOT NULL DEFAULT 'safe',
  severity text NOT NULL DEFAULT 'none',
  decision text NOT NULL,
  provider text NOT NULL DEFAULT 'none',
  content_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS content_moderation_logs_user_created ON content_moderation_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS content_moderation_logs_cache ON content_moderation_logs(user_id, content_type, content_hash, created_at DESC);
CREATE INDEX IF NOT EXISTS content_moderation_logs_created ON content_moderation_logs(created_at);

-- Prevents two simultaneous turns on one debate from producing inconsistent state.
ALTER TABLE voxora_debates ADD COLUMN IF NOT EXISTS turn_lock_until timestamptz;
