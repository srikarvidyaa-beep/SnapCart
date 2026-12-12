import { query } from './src/lib/db/index.js';

async function addShortAliases() {
  const mappings = [
    { short: 'pineapple', full: 'Fresh Pineapple' },
    { short: 'watermelon', full: 'Fresh Watermelon' },
    { short: 'amul butter', full: 'Amul Butter Pasteurized' },
    { short: 'eggs', full: 'Farm Fresh Eggs' },
    { short: 'vim liquid', full: 'Vim Liquid Dishwash Gel' },
    { short: 'vim', full: 'Vim Liquid Dishwash Gel' }
  ];

  for (const map of mappings) {
    // Find the product ID
    const prod = await query(`SELECT id FROM products WHERE name = $1`, [map.full]);
    if (prod.rows.length > 0) {
      // Add the short name as an alias
      await query(
        `INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
         VALUES ($1, $2, 'en', 'seed', 0)
         ON CONFLICT (alias_text, language) DO NOTHING`,
        [prod.rows[0].id, map.short]
      );
      console.log(`✅ Added alias: "${map.short}" -> "${map.full}"`);
    } else {
      console.log(`❌ Product not found: ${map.full}`);
    }
  }

  // Clear cache so the scan runs fresh
  await query('DELETE FROM scans');
  console.log('\n🧹 Cache cleared. Reload your browser and scan again!');
  process.exit(0);
}

addShortAliases();