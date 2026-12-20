ALTER TABLE voxora_debates
ADD COLUMN IF NOT EXISTS source_mode text NOT NULL DEFAULT 'text'
CHECK (source_mode IN ('text','voice'));
