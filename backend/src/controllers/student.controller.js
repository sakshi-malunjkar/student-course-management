const studentService = require('../services/student.service');
const AppError = require('../utils/AppError');

const notFound = () => new AppError(404, 'STUDENT_NOT_FOUND', 'Student does not exist');

// GET /api/students (admin)
const getStudents = async (req, res) => {
  res.json({ success: true, data: await studentService.findAll() });
};

// GET /api/students/me (student)
const getMyProfile = async (req, res) => {
  const student = await studentService.findById(req.user.student_id);
  if (!student) throw notFound();
  res.json({ success: true, data: student });
};

// GET /api/students/:id (admin, or the student themselves)
const getStudent = async (req, res) => {
  const { id } = req.params;
  if (req.user.role === 'student' && req.user.student_id !== id) {
    throw new AppError(403, 'FORBIDDEN', 'You can only view your own details');
  }
  const student = await studentService.findById(id);
  if (!student) throw notFound();
  res.json({ success: true, data: student });
};

// POST /api/students (admin)
const createStudent = async (req, res) => {
  const student = await studentService.createStudent(req.body);
  res.status(201).json({ success: true, data: student });
};

// PUT /api/students/:id (admin) - partial update: only the fields sent are changed
const updateStudent = async (req, res) => {
  if (!studentService.UPDATABLE_FIELDS.some((f) => Object.hasOwn(req.body, f))) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `Send at least one field to update: ${studentService.UPDATABLE_FIELDS.join(', ')}`
    );
  }
  const student = await studentService.updateStudent(req.params.id, req.body);
  res.json({ success: true, data: student });
};

// DELETE /api/students/:id?mode=restrict|cascade (admin); defaults to the safer 'restrict'
const deleteStudent = async (req, res) => {
  const mode = req.query.mode || 'restrict';
  await studentService.deleteStudent(req.params.id, mode);
  res.json({ success: true, data: { message: 'Student deleted' } });
};

module.exports = {
  getStudents,
  getMyProfile,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
};
