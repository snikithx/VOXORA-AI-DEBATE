CREATE TABLE IF NOT EXISTS voxora_progress (
  user_id TEXT PRIMARY KEY,
  xp_total INTEGER NOT NULL DEFAULT 0,
  tutorial_seen_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS voxora_daily_claims (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  claim_day DATE NOT NULL,
  xp_awarded INTEGER NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, claim_day)
);
CREATE INDEX IF NOT EXISTS voxora_daily_claims_user_day ON voxora_daily_claims(user_id, claim_day);