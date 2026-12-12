import { query } from '../db/index.js';
import { normalizeText } from './normalize.js';

export async function matchProduct(itemText) {
  const raw = (itemText || '').toLowerCase().trim().replace(/[^\w\s]/gi, '').replace(/\s+/g, ' ');
  const normalized = normalizeText(itemText);
  const candidates = [raw, normalized];

  // Step 1: exact alias (case-insensitive, both forms)
  const exactAlias = await query(`
    SELECT p.id, p.name, p.brand, p.pack_size_value, p.pack_size_unit, p.price_inr, pa.alias_text, 1.0 as confidence
    FROM product_aliases pa JOIN products p ON p.id = pa.product_id
    WHERE LOWER(pa.alias_text) = ANY($1)
    ORDER BY CASE WHEN pa.source='user_correction' THEN 1 ELSE 2 END, pa.usage_count DESC
    LIMIT 1
  `, [candidates]);
  if (exactAlias.rows.length > 0)
    return { product: exactAlias.rows[0], confidence: 1.0, matchedVia: 'exact_alias', suggestions: [] };

  // Step 2: exact product name (case-insensitive, both forms)
  const exactName = await query(`
    SELECT id, name, brand, pack_size_value, pack_size_unit, price_inr, 0.95 as confidence
    FROM products WHERE LOWER(name) = ANY($1) LIMIT 1
  `, [candidates]);
  if (exactName.rows.length > 0)
    return { product: exactName.rows[0], confidence: 0.95, matchedVia: 'exact_name', suggestions: [] };

  // Step 3: trigram fuzzy — ALWAYS return top 3 so a yellow item has suggestions
  const fuzzySearch = await query(`
    SELECT p.id, p.name, p.brand, p.pack_size_value, p.pack_size_unit, p.price_inr,
      GREATEST(
        similarity(p.name, $1), similarity(p.name, $2),
        COALESCE((SELECT MAX(GREATEST(similarity(alias_text,$1),similarity(alias_text,$2)))
                  FROM product_aliases WHERE product_id = p.id), 0)
      ) as confidence
    FROM products p
    ORDER BY confidence DESC
    LIMIT 3
  `, [normalized, raw]);

  if (fuzzySearch.rows.length > 0) {
    const top = fuzzySearch.rows[0];
    const conf = parseFloat(top.confidence);
    // Only treat as a real match if similarity is meaningful; else it's "none"
    if (conf < 0.3) {
      return { product: null, confidence: conf, matchedVia: 'none', suggestions: [] };
    }
    return { product: top, confidence: conf, matchedVia: 'fuzzy_trgm', suggestions: fuzzySearch.rows.slice(1) };
  }

  return { product: null, confidence: 0.0, matchedVia: 'none', suggestions: [] };
}