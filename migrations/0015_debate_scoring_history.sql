ALTER TABLE voxora_debates ADD COLUMN IF NOT EXISTS scoring_history jsonb NOT NULL DEFAULT '[]'::jsonb;
