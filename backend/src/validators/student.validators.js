const { body, param, query } = require('express-validator');

// Student profile fields shared by create, register and update
const profileRules = [
  body('first_name').exists({ checkFalsy: true }).withMessage('first_name is required').bail()
    .isString().trim().isLength({ max: 50 }).withMessage('first_name must be at most 50 characters'),
  body('last_name').exists({ checkFalsy: true }).withMessage('last_name is required').bail()
    .isString().trim().isLength({ max: 50 }).withMessage('last_name must be at most 50 characters'),
  body('email').exists({ checkFalsy: true }).withMessage('email is required').bail()
    .isEmail().withMessage('email must be a valid email address')
    .isLength({ max: 100 }).withMessage('email must be at most 100 characters')
    .normalizeEmail({ gmail_remove_dots: false }),
  body('phone').exists({ checkFalsy: true }).withMessage('phone is required').bail()
    .matches(/^[0-9+\-\s()]{7,20}$/).withMessage('phone must be 7-20 digits (+, -, spaces and brackets allowed)'),
  body('date_of_birth').exists({ checkFalsy: true }).withMessage('date_of_birth is required').bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('date_of_birth must be in YYYY-MM-DD format').bail()
    .isISO8601({ strict: true }).withMessage('date_of_birth is not a valid date').bail()
    .isBefore().withMessage('date_of_birth cannot be in the future'),
];

const courseIdValue = (chain) =>
  chain.isInt({ min: 1 }).withMessage('course_id must be a positive integer').toInt();

// course_id may be omitted or null (no course)
const optionalCourseId = courseIdValue(body('course_id').optional({ values: 'null' }));

// course_id must be a positive integer
const requiredCourseId = courseIdValue(
  body('course_id').exists({ values: 'null' }).withMessage('course_id is required').bail()
);

// course_id key must be present for a full update, but may be null to remove the course
// (optional() skips the whole chain when undefined, so presence is checked separately)
const presentCourseId = [
  body('course_id')
    .custom((value, { req }) => Object.hasOwn(req.body, 'course_id'))
    .withMessage('course_id is required (use null for no course)'),
  optionalCourseId,
];

// Login account fields (used when a student is created or registers)
const accountRules = [
  body('username').exists({ checkFalsy: true }).withMessage('username is required').bail()
    .isString().trim()
    .matches(/^[A-Za-z0-9_.-]{3,50}$/).withMessage('username must be 3-50 characters: letters, numbers, _ . -'),
  body('password').exists({ checkFalsy: true }).withMessage('password is required').bail()
    .isString().isLength({ min: 8, max: 72 }).withMessage('password must be 8-72 characters'),
];

const idParam = param('id').isInt({ min: 1 }).withMessage('id must be a positive integer').toInt();

const deleteModeQuery = query('mode')
  .optional()
  .isIn(['restrict', 'cascade']).withMessage("mode must be 'restrict' or 'cascade'");

module.exports = {
  createStudentRules: [...profileRules, optionalCourseId, ...accountRules],
  registerRules: [...profileRules, requiredCourseId, ...accountRules],
  updateStudentRules: [idParam, ...profileRules, ...presentCourseId],
  idRules: [idParam],
  deleteRules: [idParam, deleteModeQuery],
};
