import { query } from './src/lib/db/index.js';

async function fix() {
  // Add missing seed aliases
  await query(`
    INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
    SELECT id, 'colgate strong teeth', 'en', 'seed', 0
    FROM products WHERE name = 'Colgate Strong Teeth Toothpaste'
    ON CONFLICT (alias_text, language) DO NOTHING
  `);

  await query(`
    INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
    SELECT id, 'britannia good day', 'en', 'seed', 0
    FROM products WHERE name = 'Britannia Good Day Butter Cookies'
    ON CONFLICT (alias_text, language) DO NOTHING
  `);

  // Clear cache so the eval runs fresh
  await query('DELETE FROM scans');

  console.log('✅ Aliases added. Cache cleared.');
  process.exit(0);
}

fix();