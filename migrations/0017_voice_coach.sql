CREATE TABLE IF NOT EXISTS voxora_voice_assessments (
 id bigserial PRIMARY KEY,
 user_id text NOT NULL DEFAULT current_setting('hatchable.user_id',true),
 session_id text NOT NULL,
 exercise text NOT NULL DEFAULT 'Speaking practice',
 transcript text NOT NULL,
 duration_seconds integer NOT NULL,
 word_count integer NOT NULL,
 words_per_minute integer NOT NULL,
 filler_counts jsonb NOT NULL DEFAULT '{}'::jsonb,
 filler_total integer NOT NULL DEFAULT 0,
 overall_score integer NOT NULL,
 metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
 assessment jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT voxora_voice_assessments_user_session_key UNIQUE(user_id,session_id)
);
CREATE INDEX IF NOT EXISTS voxora_voice_assessments_user_created ON voxora_voice_assessments(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS voxora_voice_rate_limits (
 user_id text PRIMARY KEY DEFAULT current_setting('hatchable.user_id',true),
 window_start timestamptz NOT NULL DEFAULT now(),
 request_count integer NOT NULL DEFAULT 0,
 updated_at timestamptz NOT NULL DEFAULT now()
);
