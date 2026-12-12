
import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { Pool } from 'pg';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function migrate() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set');
    process.exitCode = 1;
    return;
  }

  const isLocal = process.env.DATABASE_URL.includes('localhost');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isLocal ? false : { rejectUnauthorized: false },
});

  try {
    const migrationsDir = join(__dirname, '..', 'migrations');

    const files = readdirSync(migrationsDir)
  .filter(file => {
    if (!file.endsWith('.sql')) return false;

    const content = readFileSync(
      join(migrationsDir, file),
      'utf-8'
    );

    return content.trim().length > 0;
  })
  .sort();

    console.log(`Found ${files.length} migration files`);

    for (const file of files) {
      const filePath = join(migrationsDir, file);
      const sql = readFileSync(filePath, 'utf-8');

      console.log(`Running ${file}...`);

      await pool.query(sql);

      console.log(`${file} complete`);
    }

    console.log('\nAll migrations completed successfully');

    const result = await pool.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    console.log('\nTables in database:');

    result.rows.forEach(row => {
      console.log(`- ${row.table_name}`);
    });

  } catch (error) {
    console.error('\nMigration failed:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

migrate();
