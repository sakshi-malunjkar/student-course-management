const AppError = require('./AppError');

// Messages raised by SIGNAL in database/procedures.sql -> HTTP errors
const SIGNAL_MAP = [
  { match: 'Course does not exist', status: 404, code: 'COURSE_NOT_FOUND' },
  { match: 'Student does not exist', status: 404, code: 'STUDENT_NOT_FOUND' },
  { match: 'Cannot delete', status: 409, code: 'STUDENT_HAS_COURSE' },
  { match: 'Invalid mode', status: 400, code: 'INVALID_MODE' },
];

// Unique key names from schema.sql -> friendly 409 errors
const DUPLICATE_MAP = [
  { key: 'uq_students_email', code: 'EMAIL_EXISTS', message: 'A student with this email already exists' },
  { key: 'uq_users_username', code: 'USERNAME_EXISTS', message: 'This username is already taken' },
  { key: 'uq_courses_code', code: 'COURSE_CODE_EXISTS', message: 'A course with this code already exists' },
  { key: 'uq_users_student', code: 'ACCOUNT_EXISTS', message: 'This student already has an account' },
];

// Converts a MySQL error into an AppError, or returns null if it isn't one we handle
const mapDbError = (err) => {
  const text = err.sqlMessage || '';

  // Our own SIGNAL errors
  if (err.sqlState === '45000') {
    const hit = SIGNAL_MAP.find((s) => text.includes(s.match));
    return new AppError(hit ? hit.status : 400, hit ? hit.code : 'BAD_REQUEST', text);
  }

  switch (err.errno) {
    case 1062: { // duplicate entry
      const hit = DUPLICATE_MAP.find((d) => text.includes(d.key));
      return new AppError(
        409,
        hit ? hit.code : 'DUPLICATE_ENTRY',
        hit ? hit.message : 'A record with these values already exists'
      );
    }
    case 1452: // child row: referenced parent missing
      return new AppError(404, 'REFERENCE_NOT_FOUND', 'A referenced record does not exist');
    case 1451: // parent row: still referenced by children
      return new AppError(409, 'IN_USE', 'Record is in use and cannot be deleted');
    case 3819: // CHECK constraint failed
      return new AppError(400, 'VALIDATION_ERROR', 'A value violates a database constraint');
    default:
      return null;
  }
};

module.exports = mapDbError;
