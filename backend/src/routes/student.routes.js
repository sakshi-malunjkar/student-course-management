const router = require('express').Router();
const ctrl = require('../controllers/student.controller');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const rules = require('../validators/student.validators');

// All student routes require a valid token
router.use(authenticate);

router.get('/', authorize('admin'), ctrl.getStudents);
router.post('/', authorize('admin'), rules.createStudentRules, validate, ctrl.createStudent);

// '/me' must be declared before '/:id' or "me" would be treated as an id
router.get('/me', authorize('student'), ctrl.getMyProfile);

router.get('/:id', authorize('admin', 'student'), rules.idRules, validate, ctrl.getStudent);
router.put('/:id', authorize('admin'), rules.updateStudentRules, validate, ctrl.updateStudent);
router.delete('/:id', authorize('admin'), rules.deleteRules, validate, ctrl.deleteStudent);

module.exports = router;
