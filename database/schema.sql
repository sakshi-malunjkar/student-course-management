-- Student & Course Management schema (MySQL 8.0)
-- Run this first, then seed.sql.

DROP DATABASE IF EXISTS student_course_db;
CREATE DATABASE student_course_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_course_db;

-- Courses offered
CREATE TABLE courses (
  course_id       INT AUTO_INCREMENT PRIMARY KEY,
  course_name     VARCHAR(100) NOT NULL,
  course_code     VARCHAR(20)  NOT NULL,
  course_duration INT          NOT NULL,
  duration_unit   ENUM('weeks', 'months') NOT NULL DEFAULT 'months',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_courses_code UNIQUE (course_code),
  CONSTRAINT chk_courses_duration CHECK (course_duration > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Students; course is optional, and a course with students cannot be deleted
CREATE TABLE students (
  student_id    INT AUTO_INCREMENT PRIMARY KEY,
  first_name    VARCHAR(50)  NOT NULL,
  last_name     VARCHAR(50)  NOT NULL,
  email         VARCHAR(100) NOT NULL,
  phone         VARCHAR(20)  NOT NULL,
  date_of_birth DATE         NOT NULL,
  course_id     INT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_students_email UNIQUE (email),
  CONSTRAINT fk_students_course FOREIGN KEY (course_id)
    REFERENCES courses (course_id) ON DELETE RESTRICT,
  INDEX idx_students_course_id (course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Login accounts; student_id is NULL for admins, unique so one account per student
CREATE TABLE users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('admin', 'student') NOT NULL,
  student_id    INT NULL,
  CONSTRAINT uq_users_username UNIQUE (username),
  CONSTRAINT uq_users_student UNIQUE (student_id),
  CONSTRAINT fk_users_student FOREIGN KEY (student_id)
    REFERENCES students (student_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
