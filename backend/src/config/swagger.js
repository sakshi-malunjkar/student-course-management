const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

// Reusable error response: every error uses { success: false, error: { code, message } }
const errorResponse = (description, examples) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/Error' },
      examples: Object.fromEntries(
        Object.entries(examples).map(([code, message]) => [
          code,
          { value: { success: false, error: { code, message } } },
        ])
      ),
    },
  },
});

const courseExample = {
  course_id: 1,
  course_name: 'Full Stack Web Development',
  course_code: 'FSWD101',
  course_duration: 6,
  duration_unit: 'months',
  created_at: '2026-12-01T10:00:00.000Z',
  updated_at: '2026-12-01T10:00:00.000Z',
};

const studentExample = {
  student_id: 1,
  first_name: 'Aarav',
  last_name: 'Sharma',
  email: 'aarav.sharma@example.com',
  phone: '9876543210',
  date_of_birth: '2002-03-15',
  course_id: 1,
  created_at: '2026-12-01T10:00:00.000Z',
  updated_at: '2026-12-01T10:00:00.000Z',
  course: {
    course_id: 1,
    course_name: 'Full Stack Web Development',
    course_code: 'FSWD101',
    course_duration: 6,
    duration_unit: 'months',
  },
};

const definition = {
  openapi: '3.0.3',
  info: {
    title: 'Student & Course Management API',
    version: '1.0.0',
    description:
      'REST API for managing students and courses. Log in via **POST /api/auth/login**, copy the ' +
      '`token` from the response, click **Authorize** and paste it (without the word "Bearer").\n\n' +
      'Seed accounts: `admin` / `Admin@123` and `aarav` / `Student@123`.\n\n' +
      'All errors use the shape `{ "success": false, "error": { "code", "message" } }`.',
  },
  servers: [{ url: '/', description: 'Current server' }],
  tags: [
    { name: 'Auth', description: 'Login, registration and the current user' },
    { name: 'Courses', description: 'Course catalogue' },
    { name: 'Students', description: 'Student records (admin, or a student viewing their own)' },
    { name: 'Health', description: 'Service status' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            properties: {
              code: { type: 'string', example: 'VALIDATION_ERROR' },
              message: { type: 'string', example: 'email must be a valid email address' },
            },
          },
        },
      },
      Course: { type: 'object', example: courseExample, properties: {
        course_id: { type: 'integer' },
        course_name: { type: 'string' },
        course_code: { type: 'string' },
        course_duration: { type: 'integer' },
        duration_unit: { type: 'string', enum: ['weeks', 'months'] },
        created_at: { type: 'string', format: 'date-time' },
        updated_at: { type: 'string', format: 'date-time' },
      } },
      CourseCreate: {
        type: 'object',
        required: ['course_name', 'course_code', 'course_duration'],
        properties: {
          course_name: { type: 'string', maxLength: 100, example: 'AI Basics' },
          course_code: { type: 'string', maxLength: 20, example: 'AI501' },
          course_duration: { type: 'integer', minimum: 1, example: 10 },
          duration_unit: { type: 'string', enum: ['weeks', 'months'], default: 'months', example: 'weeks' },
        },
      },
      StudentCourse: {
        type: 'object',
        nullable: true,
        description: 'The student\'s course, or null if none is assigned',
        properties: {
          course_id: { type: 'integer' },
          course_name: { type: 'string' },
          course_code: { type: 'string' },
          course_duration: { type: 'integer' },
          duration_unit: { type: 'string', enum: ['weeks', 'months'] },
        },
      },
      Student: {
        type: 'object',
        example: studentExample,
        properties: {
          student_id: { type: 'integer' },
          first_name: { type: 'string' },
          last_name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          date_of_birth: { type: 'string', format: 'date' },
          course_id: { type: 'integer', nullable: true },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
          course: { $ref: '#/components/schemas/StudentCourse' },
        },
      },
      StudentCreate: {
        type: 'object',
        required: ['first_name', 'last_name', 'email', 'phone', 'date_of_birth', 'username', 'password'],
        properties: {
          first_name: { type: 'string', maxLength: 50, example: 'Tara' },
          last_name: { type: 'string', maxLength: 50, example: 'Nair' },
          email: { type: 'string', format: 'email', example: 'tara@example.com' },
          phone: { type: 'string', example: '9000000011' },
          date_of_birth: { type: 'string', format: 'date', example: '2001-05-20' },
          course_id: { type: 'integer', nullable: true, minimum: 1, example: 1, description: 'Optional; omit or null for no course' },
          username: { type: 'string', pattern: '^[A-Za-z0-9_.-]{3,50}$', example: 'tara' },
          password: { type: 'string', minLength: 8, maxLength: 72, format: 'password', example: 'Passw0rd!' },
        },
      },
      StudentRegister: {
        type: 'object',
        required: ['first_name', 'last_name', 'email', 'phone', 'date_of_birth', 'course_id', 'username', 'password'],
        properties: {
          first_name: { type: 'string', maxLength: 50, example: 'Ravi' },
          last_name: { type: 'string', maxLength: 50, example: 'Das' },
          email: { type: 'string', format: 'email', example: 'ravi@example.com' },
          phone: { type: 'string', example: '9000000022' },
          date_of_birth: { type: 'string', format: 'date', example: '2000-08-08' },
          course_id: { type: 'integer', minimum: 1, example: 1, description: 'Required for self-registration' },
          username: { type: 'string', pattern: '^[A-Za-z0-9_.-]{3,50}$', example: 'ravi' },
          password: { type: 'string', minLength: 8, maxLength: 72, format: 'password', example: 'Passw0rd!' },
        },
      },
      StudentUpdate: {
        type: 'object',
        minProperties: 1,
        description: 'Send only the fields to change. `course_id: null` removes the course; omitting it keeps it.',
        properties: {
          first_name: { type: 'string', maxLength: 50, example: 'Tara' },
          last_name: { type: 'string', maxLength: 50 },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          date_of_birth: { type: 'string', format: 'date' },
          course_id: { type: 'integer', nullable: true, minimum: 1, example: 2 },
        },
        example: { course_id: 2 },
      },
      LoginRequest: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string', example: 'admin' },
          password: { type: 'string', format: 'password', example: 'Admin@123' },
        },
      },
      AuthUser: {
        type: 'object',
        properties: {
          user_id: { type: 'integer', example: 1 },
          username: { type: 'string', example: 'admin' },
          role: { type: 'string', enum: ['admin', 'student'], example: 'admin' },
          student_id: { type: 'integer', nullable: true, example: null },
        },
      },
      CourseResponse: {
        type: 'object',
        properties: { success: { type: 'boolean', example: true }, data: { $ref: '#/components/schemas/Course' } },
      },
      CourseListResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: { type: 'array', items: { $ref: '#/components/schemas/Course' } },
        },
      },
      StudentResponse: {
        type: 'object',
        properties: { success: { type: 'boolean', example: true }, data: { $ref: '#/components/schemas/Student' } },
      },
      StudentListResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: { type: 'array', items: { $ref: '#/components/schemas/Student' } },
        },
      },
    },
    responses: {
      BadRequest: errorResponse('400 - Validation failed or malformed request', {
        VALIDATION_ERROR: 'email must be a valid email address',
        INVALID_JSON: 'Request body contains invalid JSON',
        INVALID_MODE: "Invalid mode: use 'restrict' or 'cascade'",
      }),
      Unauthorized: errorResponse('401 - Missing, invalid or expired token (or wrong credentials on login)', {
        UNAUTHORIZED: 'Authentication token is missing',
        INVALID_TOKEN: 'Invalid authentication token',
        TOKEN_EXPIRED: 'Token has expired, please log in again',
        INVALID_CREDENTIALS: 'Invalid username or password',
      }),
      Forbidden: errorResponse('403 - Authenticated, but not allowed to do this', {
        FORBIDDEN: 'You do not have permission to perform this action',
      }),
      NotFound: errorResponse('404 - Student, course or referenced record does not exist', {
        STUDENT_NOT_FOUND: 'Student does not exist',
        COURSE_NOT_FOUND: 'Course does not exist',
      }),
      Conflict: errorResponse('409 - Duplicate value, or the action conflicts with existing data', {
        EMAIL_EXISTS: 'A student with this email already exists',
        USERNAME_EXISTS: 'This username is already taken',
        COURSE_CODE_EXISTS: 'A course with this code already exists',
        STUDENT_HAS_COURSE: 'Cannot delete: student is assigned to a course (use cascade mode)',
      }),
      TooManyRequests: errorResponse('429 - Too many failed login attempts from this IP', {
        TOO_MANY_REQUESTS: 'Too many failed login attempts, please try again later',
      }),
    },
  },
};

module.exports = swaggerJsdoc({
  definition,
  // Endpoint docs live in src/docs/*.js as @openapi comment blocks
  // Glob patterns need forward slashes, even on Windows
  apis: [path.join(__dirname, '../docs/*.js').replace(/\\/g, '/')],
});
