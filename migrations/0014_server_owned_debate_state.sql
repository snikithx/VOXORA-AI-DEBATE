ALTER TABLE voxora_debates ADD COLUMN IF NOT EXISTS round_results jsonb NOT NULL DEFAULT '[]'::jsonb;
CREATE INDEX IF NOT EXISTS voxora_debates_active_user ON voxora_debates(user_id, updated_at DESC) WHERE status = 'active';
