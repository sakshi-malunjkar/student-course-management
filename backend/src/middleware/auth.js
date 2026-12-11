const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

// Verifies "Authorization: Bearer <token>" and attaches the payload to req.user
const authenticate = (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authentication token is missing'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      user_id: payload.user_id,
      role: payload.role,
      student_id: payload.student_id,
    };
    next();
  } catch (err) {
    const expired = err.name === 'TokenExpiredError';
    next(
      new AppError(
        401,
        expired ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
        expired ? 'Token has expired, please log in again' : 'Invalid authentication token'
      )
    );
  }
};

// Use after authenticate: allows only the listed roles, e.g. authorize('admin')
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError(403, 'FORBIDDEN', 'You do not have permission to perform this action'));
  }
  next();
};

module.exports = { authenticate, authorize };
