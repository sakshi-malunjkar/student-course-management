# Student & Course Management System

## Submission details

| | |
|---|---|
| **Name** | Sakshi Malunjkar |
| **College** | K.K. Wagh Institute of Engineering Education and Research |
| **Department & Year of Passing** | AI & DS, 2027 |
| **Task** | Backend – Student & Course Management |
| **GitHub** | https://github.com/sakshi-malunjkar/student-course-management |

## Overview

A full-stack web application for managing students and the courses they are enrolled in. Administrators manage students and courses; students can register themselves and view their own profile. The REST API uses raw SQL with stored procedures and transactions, JWT authentication and role-based access control.

## Features

- **JWT authentication** with bcrypt-hashed passwords and two roles: `admin` and `student`
- **Student self-registration** with a course picked from a public course list
- **Admin dashboard**: totals, students without a course and a students-per-course chart
- **Student management**: search, add, edit (partial updates) and delete with a choice of **Restrict** or **Cascade**
- **Course management**: add courses and see the students enrolled in each one
- **Student profile**: students see only their own details and course
- **Stored procedures** with transactions and automatic rollback for adding, updating and deleting students
- **Consistent error responses** with specific codes for 400, 401, 403, 404, 409 and 429
- **Interactive API documentation** with Swagger UI
- **Responsive React interface** with toasts, confirm dialogs, animations and a 3D login scene (light and dark theme on the login and register screens)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, axios, Bootstrap 5.3 + Bootstrap Icons |
| Animation / 3D | framer-motion, react-parallax-tilt, three.js with @react-three/fiber and @react-three/drei |
| Backend | Node.js, Express 5 |
| Database | MySQL 8.0 (InnoDB, utf8mb4), accessed with `mysql2` (promise API, parameterized queries, no ORM) |
| Auth | JSON Web Tokens (`jsonwebtoken`), `bcrypt` |
| Validation / security | express-validator, helmet, express-rate-limit, cors |
| API docs | swagger-jsdoc, swagger-ui-express (OpenAPI 3) |
| API testing | Postman |

## Project Structure

```
student-course-management/
├── database/
│   ├── schema.sql            # Creates the database and tables
│   ├── seed.sql              # Sample courses, students and user accounts
│   └── procedures.sql        # Stored procedures (with example CALLs at the bottom)
├── backend/
│   ├── server.js             # Entry point: loads .env, starts the server
│   ├── .env.example
│   └── src/
│       ├── app.js            # Express app: helmet, CORS, routes, error handling
│       ├── config/           # db.js (connection pool), swagger.js (OpenAPI spec)
│       ├── routes/           # auth, courses, students, health
│       ├── controllers/      # Request handlers
│       ├── services/         # student.service.js - SQL and stored procedure calls
│       ├── validators/       # express-validator rules
│       ├── middleware/       # auth (authenticate/authorize), validate, rateLimiter, errorHandler
│       ├── utils/            # AppError, dbErrors (MySQL error -> HTTP error mapping)
│       └── docs/             # Swagger endpoint documentation
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   └── src/
│       ├── api/              # Single axios instance (JWT interceptor)
│       ├── context/          # AuthContext, ToastContext
│       ├── components/       # Layouts, modals, forms, 3D scene, route guards
│       ├── pages/            # Login, Register, admin/*, student/*
│       ├── hooks/ utils/     # Media query hook, validation, helpers, animation variants
│       └── index.css
└── Screenshots/              # Images used in this README
```

## Prerequisites

- **Node.js 22 or newer** (the current backend and frontend dependencies, `helmet` 9 and Vite 8, require it)
- **MySQL 8.0** (developed against 8.0.40) with MySQL Workbench or the `mysql` command-line client
- npm (installed with Node.js)

## Setup (Windows)

### 1. Database

Run the three scripts **in this order**:

| Order | Script | Purpose |
|---|---|---|
| 1 | `database/schema.sql` | Creates `student_course_db` and the tables |
| 2 | `database/seed.sql` | Inserts sample data |
| 3 | `database/procedures.sql` | Creates the stored procedures |

> **Warning:** `schema.sql` begins with `DROP DATABASE IF EXISTS student_course_db`. Running it again deletes all existing data in that database.

**Option A: MySQL Workbench**

1. Connect to your local MySQL server.
2. Choose **File → Open SQL Script**, pick the script and click the lightning-bolt **Execute** button.
3. Repeat for each script in the order above.

**Option B: command line** (PowerShell, from the project root; `mysql` must be on your PATH, normally `C:\Program Files\MySQL\MySQL Server 8.0\bin`)

```powershell
mysql -u root -p -e "source database/schema.sql"
mysql -u root -p -e "source database/seed.sql"
mysql -u root -p -e "source database/procedures.sql"
```

### 2. Backend

```powershell
cd backend
Copy-Item .env.example .env
notepad .env
npm install
npm run dev
```

Edit `.env` before starting:

| Variable | Description | Default / example |
|---|---|---|
| `DB_HOST` | MySQL host | `localhost` |
| `DB_USER` | MySQL user | `root` |
| `DB_PASSWORD` | MySQL password | *(your password)* |
| `DB_NAME` | Database name | `student_course_db` |
| `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` | Set to `true` only if `/api/health` fails with an "RSA public key" error (local development only) | `false` |
| `PORT` | API port | `5000` |
| `CORS_ORIGIN` | Allowed browser origin(s), comma-separated | `http://localhost:5173` |
| `LOGIN_RATE_LIMIT_MAX` | Failed login attempts allowed per IP per window | `10` |
| `LOGIN_RATE_WINDOW_MINUTES` | Rate limit window | `15` |
| `JWT_SECRET` | Secret used to sign tokens (**required**; use a long random string) | - |
| `JWT_EXPIRES_IN` | Token lifetime | `1d` |

Generate a secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`npm start` runs the server without auto-reload.

### 3. Frontend

Open a second terminal:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

`frontend/.env` contains one variable: `VITE_API_URL=http://localhost:5000/api`.

### 4. URLs

| What | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000/api |
| Health check | http://localhost:5000/api/health |
| Swagger UI | http://localhost:5000/api-docs |

The frontend uses a fixed port (5173) because the backend's CORS setting allows that origin.

## Demo Credentials

These accounts are created by `seed.sql`.

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `Admin@123` |
| Student | `aarav` (also `diya`, `rohan`, `sneha`, `vikram`, `ananya`, `karan`, `meera`) | `Student@123` |

`karan` and `meera` are students without a course. Change these passwords before using the system anywhere other than a local demo.

## Database Design

### Entity-relationship diagram

```mermaid
erDiagram
    COURSES ||--o{ STUDENTS : "enrolled in (ON DELETE RESTRICT)"
    STUDENTS ||--o| USERS : "has login (ON DELETE CASCADE)"

    COURSES {
        int course_id PK
        varchar course_name
        varchar course_code UK
        int course_duration "CHECK > 0"
        enum duration_unit "weeks or months"
        timestamp created_at
        timestamp updated_at
    }
    STUDENTS {
        int student_id PK
        varchar first_name
        varchar last_name
        varchar email UK
        varchar phone
        date date_of_birth
        int course_id FK "nullable, indexed"
        timestamp created_at
        timestamp updated_at
    }
    USERS {
        int user_id PK
        varchar username UK
        varchar password_hash
        enum role "admin or student"
        int student_id FK "unique, NULL for admin"
    }
```

### Tables

All tables use InnoDB and `utf8mb4` / `utf8mb4_unicode_ci`.

**`courses`**

| Column | Type | Constraints |
|---|---|---|
| `course_id` | INT | PRIMARY KEY, AUTO_INCREMENT |
| `course_name` | VARCHAR(100) | NOT NULL |
| `course_code` | VARCHAR(20) | NOT NULL, UNIQUE (`uq_courses_code`) |
| `course_duration` | INT | NOT NULL, CHECK `> 0` (`chk_courses_duration`) |
| `duration_unit` | ENUM('weeks','months') | NOT NULL, default `'months'` |
| `created_at` / `updated_at` | TIMESTAMP | default `CURRENT_TIMESTAMP`; `updated_at` refreshes on update |

**`students`**

| Column | Type | Constraints |
|---|---|---|
| `student_id` | INT | PRIMARY KEY, AUTO_INCREMENT |
| `first_name`, `last_name` | VARCHAR(50) | NOT NULL |
| `email` | VARCHAR(100) | NOT NULL, UNIQUE (`uq_students_email`) |
| `phone` | VARCHAR(20) | NOT NULL |
| `date_of_birth` | DATE | NOT NULL |
| `course_id` | INT | NULL allowed; FOREIGN KEY → `courses(course_id)` **ON DELETE RESTRICT**; indexed (`idx_students_course_id`) |
| `created_at` / `updated_at` | TIMESTAMP | as above |

**`users`**

| Column | Type | Constraints |
|---|---|---|
| `user_id` | INT | PRIMARY KEY, AUTO_INCREMENT |
| `username` | VARCHAR(50) | NOT NULL, UNIQUE (`uq_users_username`) |
| `password_hash` | VARCHAR(255) | NOT NULL (bcrypt hash) |
| `role` | ENUM('admin','student') | NOT NULL |
| `student_id` | INT | NULL for admins; UNIQUE (`uq_users_student`); FOREIGN KEY → `students(student_id)` **ON DELETE CASCADE** |

### Relationships

- A **course** has many **students**; a student belongs to at most one course (optional).
- A **student** has at most one **user** account; an `admin` user has no student.
- A course that still has students cannot be deleted (RESTRICT). Deleting a student removes their login account automatically (CASCADE).

### Seed data

4 courses, 8 students (two without a course), 1 admin and 8 student accounts.

## Stored Procedures

Defined in `database/procedures.sql`. Every write procedure uses `START TRANSACTION` and an `EXIT HANDLER FOR SQLEXCEPTION` that runs `ROLLBACK` and then `RESIGNAL`, so the caller receives the original error and no partial changes are kept. Validation failures are raised with `SIGNAL SQLSTATE '45000'` and a clear message. The backend maps these messages to HTTP 404/409/400 responses.

| Procedure | Parameters | Behaviour |
|---|---|---|
| `sp_add_student` | `p_first_name`, `p_last_name`, `p_email`, `p_phone`, `p_date_of_birth`, `p_course_id` (nullable), `p_username`, `p_password_hash` | Checks the course exists (`Course does not exist`), inserts the student, inserts their `users` row with role `student`, commits, and returns the new student with course details. If any step fails (for example a duplicate username), the student insert is rolled back too. |
| `sp_update_student` | `p_student_id`, `p_first_name`, `p_last_name`, `p_email`, `p_phone`, `p_date_of_birth`, `p_course_id` (nullable) | Locks the student row, checks the student (`Student does not exist`) and the new course (`Course does not exist`), overwrites all fields (a `NULL` course removes the course), commits, and returns the updated student with course details. |
| `sp_delete_student` | `p_student_id`, `p_mode` (`'restrict'` or `'cascade'`) | Validates the mode (`Invalid mode`) and the student. In `restrict` mode it refuses if the student has a course (`Cannot delete: student is assigned to a course ...`). Otherwise it deletes the student; the login account is removed by `ON DELETE CASCADE`. Returns `deleted_rows`. |
| `sp_get_students_by_course` | `p_course_id` | Raises `Course does not exist` for an unknown course; otherwise returns the course's students with course details, ordered by name. Read-only, so no transaction. |

The API's partial `PUT` reads the current student, merges the changes and then calls `sp_update_student` with the complete record.

### Example calls

Run these in MySQL Workbench after `USE student_course_db;`. The hash below is the seed hash for `Student@123`.

```sql
-- Add a student on course 1 (returns the student with course details)
CALL sp_add_student('Test', 'User', 'test.user@example.com', '9000000001', '2002-01-01', 1,
  'testuser', '$2b$10$IiOzKzOopENP5jtYkFah7.KFhvmwiHvYdwMhieTYmIq/KZA42PURy');

-- Failure: course does not exist
CALL sp_add_student('Bad', 'Course', 'bad.course@example.com', '9000000003', '2002-03-03', 99,
  'badcourse', '$2b$10$IiOzKzOopENP5jtYkFah7.KFhvmwiHvYdwMhieTYmIq/KZA42PURy');

-- Failure with rollback: username 'admin' already exists, so the student insert is undone
CALL sp_add_student('Roll', 'Back', 'roll.back@example.com', '9000000005', '2002-05-05', 1,
  'admin', '$2b$10$IiOzKzOopENP5jtYkFah7.KFhvmwiHvYdwMhieTYmIq/KZA42PURy');
SELECT * FROM students WHERE email = 'roll.back@example.com';   -- 0 rows

-- Move student 1 to course 3 and change the phone
CALL sp_update_student(1, 'Aarav', 'Sharma', 'aarav.sharma@example.com', '9111111111', '2002-03-15', 3);

-- Failures: unknown student / unknown course
CALL sp_update_student(999, 'X', 'Y', 'x@example.com', '9000000006', '2002-06-06', 1);
CALL sp_update_student(1, 'Aarav', 'Sharma', 'aarav.sharma@example.com', '9111111111', '2002-03-15', 99);

-- Delete: restrict is blocked when the student has a course, cascade is not
CALL sp_delete_student(2, 'restrict');   -- error: assigned to a course
CALL sp_delete_student(7, 'restrict');   -- OK if the student has no course
CALL sp_delete_student(2, 'cascade');    -- deletes the student and their login account

-- Students of a course
CALL sp_get_students_by_course(1);
CALL sp_get_students_by_course(99);      -- error: Course does not exist
```

More examples are listed in comments at the bottom of `procedures.sql`. Test calls change data; re-run `schema.sql` and `seed.sql` to reset.

## API Reference

Base URL: `http://localhost:5000/api`. Protected endpoints need the header `Authorization: Bearer <token>`. Full request/response examples are available in Swagger UI at `/api-docs`.

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | API and database status |
| POST | `/auth/login` | Public (rate limited) | Log in; returns a JWT and basic user info |
| POST | `/auth/register` | Public | Student self-registration; a course is required |
| GET | `/auth/me` | Any logged-in user | Current user (students also get name, email and course id) |
| GET | `/courses` | Public | List all courses (used by the registration form) |
| POST | `/courses` | Admin | Create a course |
| GET | `/courses/:id/students` | Admin | Students enrolled in a course |
| GET | `/students` | Admin | All students with nested course details |
| POST | `/students` | Admin | Add a student and their login account (course optional) |
| GET | `/students/me` | Student | Own details and course |
| GET | `/students/:id` | Admin, or the student themselves | One student; another student's id returns 403 |
| PUT | `/students/:id` | Admin | Partial update (including course change); at least one field required |
| DELETE | `/students/:id?mode=restrict\|cascade` | Admin | Delete a student; `restrict` is the default |

Student objects include the course as a nested object:

```json
{
  "success": true,
  "data": {
    "student_id": 1,
    "first_name": "Aarav",
    "last_name": "Sharma",
    "email": "aarav.sharma@example.com",
    "phone": "9876543210",
    "date_of_birth": "2002-03-15",
    "course_id": 1,
    "course": {
      "course_id": 1,
      "course_name": "Full Stack Web Development",
      "course_code": "FSWD101",
      "course_duration": 6,
      "duration_unit": "months"
    }
  }
}
```

`course` is `null` for a student without a course. In `PUT`, `"course_id": null` removes the course and leaving `course_id` out keeps it. Username and password cannot be changed through `PUT`.

### Error format

Every error uses the same shape:

```json
{
  "success": false,
  "error": { "code": "COURSE_NOT_FOUND", "message": "Course does not exist" }
}
```

| Status | Meaning | Error codes |
|---|---|---|
| 400 | Invalid input | `VALIDATION_ERROR`, `INVALID_JSON`, `INVALID_MODE` |
| 401 | Not authenticated | `UNAUTHORIZED`, `INVALID_TOKEN`, `TOKEN_EXPIRED`, `INVALID_CREDENTIALS` |
| 403 | Not allowed | `FORBIDDEN` |
| 404 | Not found | `STUDENT_NOT_FOUND`, `COURSE_NOT_FOUND`, `REFERENCE_NOT_FOUND`, `NOT_FOUND` (unknown route) |
| 409 | Conflict | `EMAIL_EXISTS`, `USERNAME_EXISTS`, `COURSE_CODE_EXISTS`, `STUDENT_HAS_COURSE`, `IN_USE`, `DUPLICATE_ENTRY` |
| 413 | Request body over 10 KB | `PAYLOAD_TOO_LARGE` |
| 429 | Too many failed logins | `TOO_MANY_REQUESTS` |
| 500 | Unexpected server error (details are logged, not returned) | `INTERNAL_ERROR` |
| 503 | Database unreachable | `DB_UNAVAILABLE` |

## Authentication & Authorization

- **Login** (`POST /api/auth/login`) compares the password with the stored **bcrypt** hash (cost 10) and returns a **JWT** signed with `JWT_SECRET`. The token carries `user_id`, `role` and `student_id` and expires after `JWT_EXPIRES_IN`.
- A wrong username and a wrong password return the same `INVALID_CREDENTIALS` response, and a dummy hash is compared for unknown usernames so response time does not reveal valid usernames.
- **`authenticate`** middleware verifies the `Authorization: Bearer <token>` header (401 if missing, invalid or expired). **`authorize(...roles)`** returns 403 when the role is not allowed.
- **Roles:** `admin` can manage all students and courses. `student` can read only their own record.
- **Students can never read another student's data:** `/students/me` always uses the id from the token, `/students/:id` returns 403 unless the id matches the token's `student_id`, and the student list and course-student endpoints are admin-only.
- Self-registered accounts always get the `student` role; the role cannot be chosen by the client.
- The React app stores the token in `localStorage`, attaches it to every request through one axios instance and logs the user out automatically on a 401. Routes are guarded by role.

## Delete Behaviour: Cascade vs Restrict

`DELETE /api/students/:id?mode=restrict|cascade` calls `sp_delete_student`.

| Mode | What happens |
|---|---|
| `restrict` (default) | The student is deleted only if they have **no course** assigned. Otherwise the API returns **409** `STUDENT_HAS_COURSE`. Remove the course first (edit the student) or use cascade. |
| `cascade` | The student is deleted even if they have a course, and their login account is removed automatically through the `ON DELETE CASCADE` foreign key on `users.student_id`. |

At the database level, the `students.course_id` foreign key uses `ON DELETE RESTRICT`, so a **course** that still has students cannot be deleted. In the admin UI, the delete dialog asks the admin to choose Restrict or Cascade and shows the 409 message inside the dialog when Restrict is blocked.

## Security Measures

- **Input validation** on every route with express-validator (types, lengths, email format, phone and date formats, positive integer ids, allowed `mode` values, password length 8-72). The frontend mirrors these rules.
- **Parameterized queries only** (`mysql2`); no string-built SQL, no ORM.
- **Passwords** are hashed with bcrypt; password hashes are never returned by any endpoint.
- **Login rate limiting** with express-rate-limit: 10 failed attempts per IP per 15 minutes by default (successful logins are not counted).
- **helmet** security headers; `X-Powered-By` removed.
- **CORS** restricted to `CORS_ORIGIN`.
- **Request body limit** of 10 KB.
- **Generic 500 responses**: unexpected errors are logged on the server, and clients only see a generic message.
- **Database errors mapped to safe HTTP errors** (duplicates, foreign-key failures, procedure errors) so SQL details are not exposed.
- Secrets live in `.env`, which is excluded by `.gitignore`.

## Screenshots

### Database

![Schema and tables in MySQL Workbench](Screenshots/01-database-schema-tables.png)
*`schema.sql` open in MySQL Workbench; the Navigator shows the `courses`, `students` and `users` tables in `student_course_db`.*

![Students with their courses](Screenshots/02-database-students-with-courses-query.png)
*A `LEFT JOIN` of `students` and `courses`: students without a course show `NULL` for the course columns.*

![Stored procedures list](Screenshots/03-database-stored-procedures.png)
*`SHOW PROCEDURE STATUS` lists the four stored procedures created by `procedures.sql`.*

![Restrict delete blocked](Screenshots/04-database-restrict-delete-error.png)
*`CALL sp_delete_student(1, 'restrict')` fails with error 1644 because the student has a course; the transaction is rolled back and nothing is deleted.*

![ER diagram](Screenshots/05-database-er-diagram.png)
*Entity-relationship diagram of `courses`, `students` and `users`. The model file is `Screenshots/Database_Schema.mwb`.*

### Postman

![GET /api/courses without a token](Screenshots/06-postman-get-courses-public.png)
*`GET /api/courses` is public: it returns the course list with no token.*

![GET /api/students as admin](Screenshots/07-postman-get-students-admin.png)
*`GET /api/students` with an admin Bearer token returns students with nested course details.*

![POST /api/students](Screenshots/08-postman-create-student.png)
*`POST /api/students` returns `201 Created` with the new student and their course.*

![Validation error response](Screenshots/09-postman-validation-error.png)
*Errors use the standard `{ success: false, error: { code, message } }` format; here a `400 VALIDATION_ERROR` lists the missing fields.*

### Swagger

![Swagger login request](Screenshots/10-swagger-login-request.png)
*Swagger UI at `/api-docs`: the `POST /api/auth/login` request body with the generated curl command.*

![Swagger login response](Screenshots/11-swagger-login-response.png)
*The `200` response contains the JWT and the user's id, username and role. The response headers show the helmet security headers.*

### Frontend

![Login page](Screenshots/12-frontend-login.png)
*Login page with the 3D scene, shown in the dark theme.*

![Admin dashboard](Screenshots/13-frontend-admin-dashboard.png)
*Admin dashboard: totals, students without a course and the students-per-course chart.*

![Admin students](Screenshots/14-frontend-admin-students.png)
*Students table with search, course details and edit/delete actions.*

![Admin courses](Screenshots/15-frontend-admin-courses.png)
*Courses as cards with the number of enrolled students; clicking a card lists its students.*

![Add course dialog](Screenshots/16-frontend-add-course-modal.png)
*Add-course dialog with inline validation.*

![Student profile](Screenshots/17-frontend-student-profile.png)
*A student's read-only profile with their course information.*

## Requirements Checklist

| Requirement | Implemented in |
|---|---|
| Course entity: name, unique code, positive duration, unit (weeks/months, default months), timestamps | `database/schema.sql` → `courses` |
| Student entity with optional course (FK, `ON DELETE RESTRICT`) and an index on `course_id` | `database/schema.sql` → `students` |
| User accounts with roles (`admin`, `student`); student login linked 1:1 to a student, removed on cascade | `database/schema.sql` → `users` |
| InnoDB, utf8mb4, sensible NOT NULL / UNIQUE / CHECK constraints | `database/schema.sql` |
| Sample data: 4 courses, 8 students (some without a course), users with bcrypt hashes | `database/seed.sql` |
| Raw SQL with `mysql2`, parameterized queries, no ORM | `backend/src/config/db.js`, `backend/src/services/student.service.js`, controllers |
| Stored procedures for add / update / delete / list by course | `database/procedures.sql` |
| Transactions with `EXIT HANDLER` rollback | `sp_add_student`, `sp_update_student`, `sp_delete_student` |
| Add student with a course; 404 if the course does not exist | `POST /api/students` → `sp_add_student` + `backend/src/utils/dbErrors.js` |
| List all students with nested course details as JSON | `GET /api/students`, `formatStudent()` in `student.service.js` |
| Update a student, including a course change (partial update) | `PUT /api/students/:id`, `updateStudent()` in `student.service.js` |
| Delete with cascade or restrict; restrict returns 409 when the student has a course | `DELETE /api/students/:id?mode=`, `sp_delete_student` |
| Students enrolled in a course | `GET /api/courses/:id/students` → `sp_get_students_by_course` |
| Public course list for the registration form; course creation by admin | `GET /api/courses`, `POST /api/courses` |
| Student self-registration with a course pick | `POST /api/auth/register`, `frontend/src/pages/Register.jsx` |
| JWT authentication with bcrypt password hashing | `backend/src/controllers/auth.controller.js`, `backend/src/middleware/auth.js` |
| Role-based access (admin / student); a student sees only their own data | `authorize()` in `backend/src/middleware/auth.js`, `backend/src/controllers/student.controller.js` |
| Own profile for students | `GET /api/students/me`, `frontend/src/pages/student/MyProfile.jsx` |
| Input validation | `backend/src/validators/`, `backend/src/middleware/validate.js`, `frontend/src/utils/validation.js` |
| Consistent errors and status codes (400, 401, 403, 404, 409, 500) | `backend/src/middleware/errorHandler.js`, `backend/src/utils/dbErrors.js` |
| Security: rate limiting, helmet, no password hashes returned | `backend/src/middleware/rateLimiter.js`, `backend/src/app.js` |
| API testing with Postman | Screenshots 06-09 |
| Swagger / OpenAPI documentation with JWT Authorize | `backend/src/config/swagger.js`, `backend/src/docs/`, served at `/api-docs` |
| React (Vite) frontend: login, register, admin dashboard, students, courses, student profile, role-based navigation | `frontend/src/` |
| Loading spinners, toasts and confirm dialogs | `Spinner.jsx`, `ToastContext.jsx`, `Modal.jsx`, `DeleteStudentModal.jsx` |
| Search, add/edit modal and Cascade/Restrict delete dialog in the admin UI | `frontend/src/pages/admin/Students.jsx` and related components |
| API base URL from `.env`; one axios instance that attaches the JWT and logs out on 401 | `frontend/.env.example`, `frontend/src/api/client.js` |
| CORS allows the Vite dev origin | `backend/src/app.js`, `CORS_ORIGIN` in `backend/.env.example` |
