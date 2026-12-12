import { query } from './src/lib/db/index.js';

async function addItems() {
  const items = [
    { name: 'Fresh Pineapple', brand: 'Fresh', price: 60 },
    { name: 'Fresh Watermelon', brand: 'Fresh', price: 40 },
    { name: 'Amul Butter Pasteurized', brand: 'Amul', price: 56 },
    { name: 'Farm Fresh Eggs', brand: 'Farm Fresh', price: 8 },
    { name: 'Kurkure Masala Munch', brand: 'Kurkure', price: 20 },
    { name: 'Vim Liquid Dishwash Gel', brand: 'Vim', price: 110 }
  ];

  for (const item of items) {
    // 1. Insert product safely
    const check = await query(`SELECT id FROM products WHERE name = $1`, [item.name]);
    let productId;
    
    if (check.rows.length === 0) {
      const ins = await query(
        `INSERT INTO products (name, brand, pack_size_value, pack_size_unit, price_inr) 
         VALUES ($1, $2, 1, 'unit', $3) RETURNING id`, 
        [item.name, item.brand, item.price]
      );
      productId = ins.rows[0].id;
    } else {
      productId = check.rows[0].id;
    }

    // 2. Add exact lowercase alias
    await query(
      `INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
       VALUES ($1, $2, 'en', 'seed', 0)
       ON CONFLICT (alias_text, language) DO NOTHING`,
      [productId, item.name.toLowerCase()]
    );
  }

  // 3. Teach the app that "karkure" (the AI typo) means "Kurkure"
  const kurkure = await query(`SELECT id FROM products WHERE name = 'Kurkure Masala Munch'`);
  if (kurkure.rows.length > 0) {
    await query(
      `INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
       VALUES ($1, 'karkure', 'en', 'seed', 0)
       ON CONFLICT (alias_text, language) DO NOTHING`,
      [kurkure.rows[0].id]
    );
  }

  // 4. Clear cache so the scan runs fresh
  await query('DELETE FROM scans');
  console.log('✅ Items added to database. Cache cleared.');
  process.exit(0);
}

addItems();