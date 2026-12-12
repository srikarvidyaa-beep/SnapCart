
CREATE TABLE IF NOT EXISTS scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_hash TEXT NOT NULL UNIQUE,
  input_type TEXT NOT NULL,
  extracted_json JSONB,
  result_json JSONB,
  execution_time_ms INTEGER,
  estimated_cost_usd NUMERIC(10, 6),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for cache lookups by hash
CREATE INDEX IF NOT EXISTS idx_scans_image_hash
  ON scans (image_hash);

-- Index for time-based queries
CREATE INDEX IF NOT EXISTS idx_scans_created_at
  ON scans (created_at DESC);
