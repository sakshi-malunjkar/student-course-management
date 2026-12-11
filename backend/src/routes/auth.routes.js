const router = require('express').Router();
const { body } = require('express-validator');
const { login, getMe, register } = require('../controllers/auth.controller');
const { registerRules } = require('../validators/student.validators');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { loginLimiter } = require('../middleware/rateLimiter');

const loginRules = [
  body('username')
    .exists({ checkFalsy: true }).withMessage('username is required').bail()
    .isString().withMessage('username must be a string').bail()
    .trim()
    .isLength({ max: 50 }).withMessage('username must be at most 50 characters'),
  body('password')
    .exists({ checkFalsy: true }).withMessage('password is required').bail()
    .isString().withMessage('password must be a string').bail()
    .isLength({ max: 72 }).withMessage('password must be at most 72 characters'),
];

router.post('/register', registerRules, validate, register);
router.post('/login', loginLimiter, loginRules, validate, login);
router.get('/me', authenticate, getMe);

module.exports = router;
