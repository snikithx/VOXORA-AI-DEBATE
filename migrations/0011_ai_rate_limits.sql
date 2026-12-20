CREATE TABLE IF NOT EXISTS voxora_ai_rate_limits (
  user_id text PRIMARY KEY,
  window_start timestamptz NOT NULL DEFAULT now(),
  request_count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
