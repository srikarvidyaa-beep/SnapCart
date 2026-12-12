
CREATE TABLE IF NOT EXISTS basket_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity NUMERIC NOT NULL DEFAULT 1,
  confidence_score NUMERIC(3, 2),
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fetching user's basket
CREATE INDEX IF NOT EXISTS idx_basket_user_id
  ON basket_items (user_id, added_at DESC);

-- Index for frequently purchased items
CREATE INDEX IF NOT EXISTS idx_basket_product_usage
  ON basket_items (product_id, user_id);
