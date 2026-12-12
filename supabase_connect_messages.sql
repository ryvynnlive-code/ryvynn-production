-- NxX Community Connect Messages
-- Ephemeral, anonymous presence messages for loneliness support
-- No user identity is stored. Messages auto-expire via expires_at filter.

CREATE TABLE IF NOT EXISTS connect_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 1 AND 180),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

-- Index for efficient expiry-filtered reads
CREATE INDEX IF NOT EXISTS idx_connect_messages_expires_at ON connect_messages (expires_at);

-- Optional: scheduled cleanup (run via pg_cron or external job)
-- DELETE FROM connect_messages WHERE expires_at < NOW();

-- RLS: service role only for writes; public reads of non-expired if desired
-- For production, prefer service-role access exclusively as implemented in the API.
