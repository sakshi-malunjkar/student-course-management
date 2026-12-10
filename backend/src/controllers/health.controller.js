const pool = require('../config/db');
const AppError = require('../utils/AppError');

// GET /api/health - reports API status and whether the database answers
const getHealth = async (req, res) => {
  try {
    await pool.query('SELECT 1');
  } catch (err) {
    console.error('Health check DB error:', err.message);
    throw new AppError(503, 'DB_UNAVAILABLE', 'Database connection failed');
  }

  res.json({
    success: true,
    data: { status: 'ok', database: 'connected', timestamp: new Date().toISOString() },
  });
};

module.exports = { getHealth };
