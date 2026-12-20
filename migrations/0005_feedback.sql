CREATE TABLE IF NOT EXISTS voxora_feedback (
  id BIGSERIAL PRIMARY KEY,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  contact_email TEXT,
  feedback TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS voxora_feedback_created_at ON voxora_feedback(created_at DESC);