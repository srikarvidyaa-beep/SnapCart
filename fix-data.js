import { query } from './src/lib/db/index.js';

async function run() {
  // ensure unique constraint so future upserts don't crash
  await query(`CREATE UNIQUE INDEX IF NOT EXISTS pa_alias_lang_uniq ON product_aliases(alias_text, language)`);
  
  // delete the wrong "learned" mapping and all history
  await query(`DELETE FROM product_aliases WHERE source = 'user_correction'`);
  await query(`DELETE FROM corrections`);
  await query(`DELETE FROM scans`);
  
  // add the correct seed aliases
  await query(`
    INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
    SELECT id, 'britannia good day', 'en', 'seed', 0 FROM products
    WHERE name = 'Britannia Good Day Butter Cookies'
    ON CONFLICT (alias_text, language) DO NOTHING`);
    
  await query(`
    INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
    SELECT id, 'colgate strong teeth', 'en', 'seed', 0 FROM products
    WHERE name = 'Colgate Strong Teeth Toothpaste'
    ON CONFLICT (alias_text, language) DO NOTHING`);
    
  console.log('✅ Bad learning cleared. Correct aliases added. Cache wiped.');
  process.exit(0);
}

run();