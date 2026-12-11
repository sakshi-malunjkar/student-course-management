const bcrypt = require('bcrypt');
const pool = require('../config/db');
const AppError = require('../utils/AppError');

const SALT_ROUNDS = 10;

// Shared SELECT: a student plus their course (course columns are NULL if unassigned)
const STUDENT_SELECT = `
  SELECT s.*, c.course_name, c.course_code, c.course_duration, c.duration_unit
  FROM students s
  LEFT JOIN courses c ON c.course_id = s.course_id`;

// Turns a flat joined row into { ...student, course: {...} | null }
const formatStudent = (row) => {
  const { course_name, course_code, course_duration, duration_unit, ...student } = row;
  student.course = row.course_id
    ? { course_id: row.course_id, course_name, course_code, course_duration, duration_unit }
    : null;
  return student;
};

const findAll = async () => {
  const [rows] = await pool.query(`${STUDENT_SELECT} ORDER BY s.student_id`);
  return rows.map(formatStudent);
};

// Returns the student or null
const findById = async (studentId) => {
  const [rows] = await pool.query(`${STUDENT_SELECT} WHERE s.student_id = ?`, [studentId]);
  return rows[0] ? formatStudent(rows[0]) : null;
};

// Stored procedures return [ [resultSetRows, okPacket], fields ]; result[0] is the rows
const findByCourse = async (courseId) => {
  const [result] = await pool.query('CALL sp_get_students_by_course(?)', [courseId]);
  return result[0].map(formatStudent);
};

// Creates the student and their login account in one transaction (sp_add_student)
const createStudent = async (data) => {
  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
  const [result] = await pool.query('CALL sp_add_student(?,?,?,?,?,?,?,?)', [
    data.first_name,
    data.last_name,
    data.email,
    data.phone,
    data.date_of_birth,
    data.course_id ?? null,
    data.username,
    passwordHash,
  ]);
  return formatStudent(result[0][0]);
};

// Fields a student update may change
const UPDATABLE_FIELDS = ['first_name', 'last_name', 'email', 'phone', 'date_of_birth', 'course_id'];

// Partial update: fields missing from `changes` keep their current values.
// course_id: null removes the course; leaving it out keeps it.
// sp_update_student overwrites every column, so we merge with the current row first.
const updateStudent = async (studentId, changes) => {
  const current = await findById(studentId);
  if (!current) throw new AppError(404, 'STUDENT_NOT_FOUND', 'Student does not exist');

  const merged = {};
  for (const f of UPDATABLE_FIELDS) {
    merged[f] = Object.hasOwn(changes, f) ? changes[f] : current[f];
  }

  const [result] = await pool.query('CALL sp_update_student(?,?,?,?,?,?,?)', [
    studentId,
    merged.first_name,
    merged.last_name,
    merged.email,
    merged.phone,
    merged.date_of_birth,
    merged.course_id ?? null,
  ]);
  return formatStudent(result[0][0]);
};

// mode: 'restrict' | 'cascade' (sp_delete_student)
const deleteStudent = async (studentId, mode) => {
  await pool.query('CALL sp_delete_student(?,?)', [studentId, mode]);
};

module.exports = {
  UPDATABLE_FIELDS,
  findAll,
  findById,
  findByCourse,
  createStudent,
  updateStudent,
  deleteStudent,
};
