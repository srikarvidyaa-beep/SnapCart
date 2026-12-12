
CREATE TABLE IF NOT EXISTS product_aliases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  alias_text TEXT NOT NULL,
  language TEXT DEFAULT 'en',
  source TEXT NOT NULL CHECK (source IN ('seed', 'user_correction')),
  usage_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (alias_text, language)
);

-- Trigram index for fast fuzzy search on aliases
CREATE INDEX IF NOT EXISTS idx_aliases_text_trgm
  ON product_aliases USING gin (alias_text gin_trgm_ops);

-- Index for finding aliases by product
CREATE INDEX IF NOT EXISTS idx_aliases_product_id
  ON product_aliases (product_id);

-- Index for prioritizing user corrections
CREATE INDEX IF NOT EXISTS idx_aliases_source_usage
  ON product_aliases (source, usage_count DESC);
