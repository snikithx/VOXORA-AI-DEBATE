ALTER TABLE voxora_feedback ADD COLUMN IF NOT EXISTS user_id TEXT;
CREATE INDEX IF NOT EXISTS voxora_feedback_user_created ON voxora_feedback(user_id, created_at DESC);