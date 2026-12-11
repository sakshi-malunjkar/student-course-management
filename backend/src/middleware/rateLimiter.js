const { rateLimit } = require('express-rate-limit');
const AppError = require('../utils/AppError');

// Brute-force protection for login: by default 10 failed attempts per IP per 15 minutes.
// Successful logins are not counted, so normal users are never locked out.
const loginLimiter = rateLimit({
  windowMs: (Number(process.env.LOGIN_RATE_WINDOW_MINUTES) || 15) * 60 * 1000,
  limit: Number(process.env.LOGIN_RATE_LIMIT_MAX) || 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(new AppError(429, 'TOO_MANY_REQUESTS', 'Too many failed login attempts, please try again later')),
});

module.exports = { loginLimiter };
