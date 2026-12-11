const router = require('express').Router();
const { body } = require('express-validator');
const { login, getMe, register } = require('../controllers/auth.controller');
const { registerRules } = require('../validators/student.validators');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

const loginRules = [
  body('username')
    .exists({ checkFalsy: true }).withMessage('username is required').bail()
    .isString().withMessage('username must be a string')
    .trim(),
  body('password')
    .exists({ checkFalsy: true }).withMessage('password is required').bail()
    .isString().withMessage('password must be a string'),
];

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.get('/me', authenticate, getMe);

module.exports = router;
