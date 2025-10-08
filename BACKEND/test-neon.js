const { Pool } = require('pg');
require('dotenv').config();

async function testNeonConnection() {
  console.log('🔗 Testing Neon database connection...');
  
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    const client = await pool.connect();
    console.log('✅ Successfully connected to Neon database!');
    
    // Test query
    const result = await client.query('SELECT NOW() as current_time, version() as postgres_version');
    console.log('📅 Current time:', result.rows[0].current_time);
    console.log('🐘 PostgreSQL version:', result.rows[0].postgres_version.split(' ')[0]);
    
    // Check if tables exist
    const tables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    console.log('📋 Existing tables:', tables.rows.length);
    tables.rows.forEach(row => {
      console.log('  - ' + row.table_name);
    });
    
    client.release();
    console.log('✅ Neon database test completed successfully!');
    
  } catch (error) {
    console.error('❌ Neon connection failed:', error.message);
    console.error('🔧 Check your DATABASE_URL in .env file');
  } finally {
    await pool.end();
  }
}

testNeonConnection();