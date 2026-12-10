const mysql = require('mysql2/promise');

// Shared connection pool (promise API); import this wherever queries are needed
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Local-dev only: lets MySQL 8 caching_sha2_password logins work without TLS (see .env.example)
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
  waitForConnections: true,
  connectionLimit: 10,
  // Return DATE columns as 'YYYY-MM-DD' strings instead of JS Dates (avoids timezone shifts)
  dateStrings: ['DATE'],
});

module.exports = pool;
