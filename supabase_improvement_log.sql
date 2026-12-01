-- Add to supabase_schema.sql or run as migration

CREATE TABLE IF NOT EXISTS improvement_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  encrypted_content TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE improvement_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own improvement logs"
  ON improvement_logs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Optional: burn_passcode_hash stored client-side only; server never sees plaintext.
-- For eternity time-lock, trigger_condition = 'date' and recipient_info holds ISO date string is already supported.
