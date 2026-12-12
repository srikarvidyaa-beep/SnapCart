
CREATE TABLE IF NOT EXISTS corrections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id UUID REFERENCES scans(id) ON DELETE SET NULL,
  user_id TEXT NOT NULL,
  original_text TEXT NOT NULL,
  original_product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  corrected_product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for correction history
CREATE INDEX IF NOT EXISTS idx_corrections_user_id
  ON corrections (user_id, created_at DESC);

-- Index for finding corrections by scan
CREATE INDEX IF NOT EXISTS idx_corrections_scan_id
  ON corrections (scan_id);
