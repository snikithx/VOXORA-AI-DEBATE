ALTER TABLE voxora_debates
  ADD COLUMN IF NOT EXISTS history_hidden BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS voxora_debates_visible_history
  ON voxora_debates(user_id, updated_at DESC)
  WHERE history_hidden = false;