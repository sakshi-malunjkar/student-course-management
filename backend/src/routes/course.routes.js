const router = require('express').Router();
const { body, param } = require('express-validator');
const ctrl = require('../controllers/course.controller');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const createCourseRules = [
  body('course_name').exists({ checkFalsy: true }).withMessage('course_name is required').bail()
    .isString().trim().isLength({ max: 100 }).withMessage('course_name must be at most 100 characters'),
  body('course_code').exists({ checkFalsy: true }).withMessage('course_code is required').bail()
    .isString().trim().isLength({ max: 20 }).withMessage('course_code must be at most 20 characters'),
  body('course_duration').exists({ values: 'null' }).withMessage('course_duration is required').bail()
    .isInt({ min: 1 }).withMessage('course_duration must be a positive integer').toInt(),
  body('duration_unit').optional()
    .isIn(['weeks', 'months']).withMessage("duration_unit must be 'weeks' or 'months'"),
];

const idRule = param('id').isInt({ min: 1 }).withMessage('id must be a positive integer').toInt();

// Public: the registration form needs the course list before anyone is logged in
router.get('/', ctrl.getCourses);

router.post('/', authenticate, authorize('admin'), createCourseRules, validate, ctrl.createCourse);
router.get('/:id/students', authenticate, authorize('admin'), idRule, validate, ctrl.getCourseStudents);

module.exports = router;
