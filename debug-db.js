import { Pool } from 'pg';

// Local database connection (no SSL needed)
// Change 'postgres' after the colon to your actual installation password
const testUrl = "postgresql://postgres:Srikarvidya@24@localhost:5432/postgres";

console.log("Attempting to connect to local database...");

const pool = new Pool({
  connectionString: testUrl,
  ssl: false, // Disable SSL for local connections
});

async function test() {
  try {
    console.log("\n⏳ Connecting...");
    const client = await pool.connect();
    console.log("✅ SUCCESS: Connected to local database!");
    
    const res = await client.query('SELECT version()');
    console.log("Database Version:", res.rows[0].version.split(',')[0]);
    
    client.release();
    await pool.end();
  } catch (err) {
    console.error("\n❌ FAILED to connect.");
    console.error("Error Code:", err.code);
    console.error("Error Message:", err.message);
    await pool.end();
  }
}

test();