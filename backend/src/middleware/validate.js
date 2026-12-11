const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

// Place after express-validator rule chains; turns any failures into one 400 error
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors.array().map((e) => e.msg).join('; ');
    return next(new AppError(400, 'VALIDATION_ERROR', message));
  }
  next();
};

module.exports = validate;
