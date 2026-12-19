CREATE TABLE voxora_profiles (
  user_id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  avatar_choice INTEGER NOT NULL DEFAULT 1,
  avatar_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE voxora_activity (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE voxora_debates (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  opponent_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  turns INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX voxora_activity_user_created ON voxora_activity(user_id, created_at DESC);
CREATE INDEX voxora_debates_user_created ON voxora_debates(user_id, created_at DESC);