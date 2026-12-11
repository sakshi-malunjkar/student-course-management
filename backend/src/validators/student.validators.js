const { body, param, query } = require('express-validator');

// Starts a rule for a body field: required fields must be present, optional ones may be omitted
const field = (name, required) =>
  required
    ? body(name).exists({ checkFalsy: true }).withMessage(`${name} is required`).bail()
    : body(name).optional();

// A trimmed, non-blank string of at most `max` characters
const textRule = (name, max, required) =>
  field(name, required)
    .isString().withMessage(`${name} must be a string`).bail()
    .trim()
    .notEmpty().withMessage(`${name} cannot be blank`).bail()
    .isLength({ max }).withMessage(`${name} must be at most ${max} characters`);

// Student profile fields. required=true for create/register, false for partial update
const profileRules = (required) => [
  textRule('first_name', 50, required),
  textRule('last_name', 50, required),
  field('email', required)
    .isString().withMessage('email must be a string').bail()
    .isEmail().withMessage('email must be a valid email address').bail()
    .isLength({ max: 100 }).withMessage('email must be at most 100 characters')
    .normalizeEmail({ gmail_remove_dots: false }),
  field('phone', required)
    .isString().withMessage('phone must be a string').bail()
    .matches(/^[0-9+\-\s()]{7,20}$/).withMessage('phone must be 7-20 digits (+, -, spaces and brackets allowed)'),
  field('date_of_birth', required)
    .isString().withMessage('date_of_birth must be a string').bail()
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

// Login account fields (used when a student is created or registers)
const accountRules = [
  body('username').exists({ checkFalsy: true }).withMessage('username is required').bail()
    .isString().withMessage('username must be a string').bail()
    .trim()
    .matches(/^[A-Za-z0-9_.-]{3,50}$/).withMessage('username must be 3-50 characters: letters, numbers, _ . -'),
  body('password').exists({ checkFalsy: true }).withMessage('password is required').bail()
    .isString().withMessage('password must be a string').bail()
    .isLength({ min: 8, max: 72 }).withMessage('password must be 8-72 characters'),
];

const idParam = param('id').isInt({ min: 1 }).withMessage('id must be a positive integer').toInt();

const deleteModeQuery = query('mode')
  .optional()
  .isIn(['restrict', 'cascade']).withMessage("mode must be 'restrict' or 'cascade'");

module.exports = {
  createStudentRules: [...profileRules(true), optionalCourseId, ...accountRules],
  registerRules: [...profileRules(true), requiredCourseId, ...accountRules],
  // Partial update: every field optional (the controller requires at least one)
  updateStudentRules: [idParam, ...profileRules(false), optionalCourseId],
  idRules: [idParam],
  deleteRules: [idParam, deleteModeQuery],
};
