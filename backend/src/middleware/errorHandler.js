const AppError = require('../utils/AppError');
const mapDbError = require('../utils/dbErrors');

// 404 for any route that did not match
const notFound = (req, res, next) => {
  next(new AppError(404, 'NOT_FOUND', `Route not found: ${req.method} ${req.originalUrl}`));
};

// Central error handler: every error leaves the API as { success: false, error: { code, message } }
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_JSON', message: 'Request body contains invalid JSON' },
    });
  }

  // Body larger than the express.json limit
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large' },
    });
  }

  // MySQL errors (duplicates, FK failures, procedure SIGNALs) become 404/409/400
  const appError = err instanceof AppError ? err : err.sqlState ? mapDbError(err) : null;
  if (appError) {
    return res.status(appError.statusCode).json({
      success: false,
      error: { code: appError.code, message: appError.message },
    });
  }

  // Anything else is unexpected: log it, but do not leak details to the client
  console.error(err);
  res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
  });
};

module.exports = { notFound, errorHandler };
