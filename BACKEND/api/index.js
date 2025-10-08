// Import the main server application
const app = require('../server');

// Initialize database on first request
let dbInitialized = false;

module.exports = async (req, res) => {
  // Initialize database tables on first serverless function call
  if (!dbInitialized) {
    try {
      const { Pool } = require('pg');
      const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
      });
      
      // Quick connection test
      const client = await pool.connect();
      console.log('✅ Neon database connected successfully');
      client.release();
      await pool.end();
      
      dbInitialized = true;
    } catch (error) {
      console.error('❌ Database connection error:', error);
    }
  }
  
  return app(req, res);
};