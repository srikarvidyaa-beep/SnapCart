import { Pool } from 'pg';

const globalForDb = globalThis;

if (!globalForDb.pool) {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set in environment variables');
  }
  
  // Detect if we're using local database to disable SSL
  const isLocal = process.env.DATABASE_URL.includes('localhost');
  
  globalForDb.pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

  globalForDb.pool.on('error', (err) => {
    console.error('Unexpected database pool error:', err);
  });
}

const pool = globalForDb.pool;

export async function query(text, params) {
  const start = Date.now();
  const result = await pool.query(text, params);
  const duration = Date.now() - start;
  
  if (process.env.NODE_ENV === 'development') {
    console.log(`[DB] Query executed in ${duration}ms, ${result.rowCount} rows`);
  }
  
  return result;
}

export async function getClient() {
  return pool.connect();
}

export default pool;