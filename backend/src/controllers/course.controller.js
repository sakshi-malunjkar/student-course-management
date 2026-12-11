const pool = require('../config/db');
const studentService = require('../services/student.service');

// GET /api/courses (public)
const getCourses = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM courses ORDER BY course_name');
  res.json({ success: true, data: rows });
};

// POST /api/courses (admin)
const createCourse = async (req, res) => {
  const { course_name, course_code, course_duration, duration_unit = 'months' } = req.body;

  const [result] = await pool.query(
    'INSERT INTO courses (course_name, course_code, course_duration, duration_unit) VALUES (?, ?, ?, ?)',
    [course_name, course_code, course_duration, duration_unit]
  );
  const [rows] = await pool.query('SELECT * FROM courses WHERE course_id = ?', [result.insertId]);

  res.status(201).json({ success: true, data: rows[0] });
};

// GET /api/courses/:id/students (admin) - 404 comes from the stored procedure
const getCourseStudents = async (req, res) => {
  res.json({ success: true, data: await studentService.findByCourse(req.params.id) });
};

module.exports = { getCourses, createCourse, getCourseStudents };
