CREATE TABLE voxora_presence (
  user_id TEXT PRIMARY KEY,
  last_seen TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX voxora_presence_last_seen ON voxora_presence(last_seen DESC);