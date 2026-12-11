const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const AppError = require('../utils/AppError');
const studentService = require('../services/student.service');

// Compared against when the username is unknown, so response time doesn't reveal valid usernames
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

// POST /api/auth/login
const login = async (req, res) => {
  const { username, password } = req.body;

  const [rows] = await pool.query(
    'SELECT user_id, username, password_hash, role, student_id FROM users WHERE username = ?',
    [username]
  );
  const user = rows[0];

  const passwordOk = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !passwordOk) {
    // Same message for both cases so attackers can't tell which part was wrong
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid username or password');
  }

  const token = jwt.sign(
    { user_id: user.user_id, role: user.role, student_id: user.student_id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );

  res.json({
    success: true,
    data: {
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        role: user.role,
        student_id: user.student_id,
      },
    },
  });
};

// GET /api/auth/me - reads fresh data from the DB, so a deleted user's old token stops working
const getMe = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT u.user_id, u.username, u.role, u.student_id,
            s.first_name, s.last_name, s.email, s.course_id
     FROM users u
     LEFT JOIN students s ON s.student_id = u.student_id
     WHERE u.user_id = ?`,
    [req.user.user_id]
  );

  if (rows.length === 0) {
    throw new AppError(401, 'UNAUTHORIZED', 'User no longer exists');
  }

  res.json({ success: true, data: { user: rows[0] } });
};

// POST /api/auth/register - public student self-registration (always role 'student')
const register = async (req, res) => {
  const student = await studentService.createStudent(req.body);
  res.status(201).json({ success: true, data: student });
};

module.exports = { login, getMe, register };
