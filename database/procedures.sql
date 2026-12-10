-- Stored procedures for student management (MySQL 8.0).
-- Run after schema.sql and seed.sql. Safe to re-run (procedures are dropped first).
-- Every write procedure runs in a transaction; any error (including our own
-- SIGNALs) rolls back and is re-raised to the caller with its original message.

USE student_course_db;

DROP PROCEDURE IF EXISTS sp_add_student;
DROP PROCEDURE IF EXISTS sp_update_student;
DROP PROCEDURE IF EXISTS sp_delete_student;
DROP PROCEDURE IF EXISTS sp_get_students_by_course;

DELIMITER $$

-- ---------------------------------------------------------------------------
-- 1. Add a student plus their login account; p_course_id may be NULL.
-- Returns the new student with course details.
-- ---------------------------------------------------------------------------
CREATE PROCEDURE sp_add_student(
  IN p_first_name    VARCHAR(50),
  IN p_last_name     VARCHAR(50),
  IN p_email         VARCHAR(100),
  IN p_phone         VARCHAR(20),
  IN p_date_of_birth DATE,
  IN p_course_id     INT,
  IN p_username      VARCHAR(50),
  IN p_password_hash VARCHAR(255)
)
BEGIN
  DECLARE v_student_id INT;

  -- Roll back and re-raise the original error on any failure
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  IF p_course_id IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM courses WHERE course_id = p_course_id) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Course does not exist';
  END IF;

  INSERT INTO students (first_name, last_name, email, phone, date_of_birth, course_id)
  VALUES (p_first_name, p_last_name, p_email, p_phone, p_date_of_birth, p_course_id);

  SET v_student_id = LAST_INSERT_ID();

  INSERT INTO users (username, password_hash, role, student_id)
  VALUES (p_username, p_password_hash, 'student', v_student_id);

  COMMIT;

  SELECT s.*, c.course_name, c.course_code, c.course_duration, c.duration_unit
  FROM students s
  LEFT JOIN courses c ON c.course_id = s.course_id
  WHERE s.student_id = v_student_id;
END$$

-- ---------------------------------------------------------------------------
-- 2. Update a student. All fields are overwritten; pass NULL for p_course_id
-- to leave the student without a course.
-- Returns the updated student with course details.
-- ---------------------------------------------------------------------------
CREATE PROCEDURE sp_update_student(
  IN p_student_id    INT,
  IN p_first_name    VARCHAR(50),
  IN p_last_name     VARCHAR(50),
  IN p_email         VARCHAR(100),
  IN p_phone         VARCHAR(20),
  IN p_date_of_birth DATE,
  IN p_course_id     INT
)
BEGIN
  DECLARE v_found INT;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  -- Lock the row so concurrent updates are serialized
  SELECT COUNT(*) INTO v_found FROM students WHERE student_id = p_student_id FOR UPDATE;
  IF v_found = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Student does not exist';
  END IF;

  IF p_course_id IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM courses WHERE course_id = p_course_id) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Course does not exist';
  END IF;

  UPDATE students
  SET first_name    = p_first_name,
      last_name     = p_last_name,
      email         = p_email,
      phone         = p_phone,
      date_of_birth = p_date_of_birth,
      course_id     = p_course_id
  WHERE student_id = p_student_id;

  COMMIT;

  SELECT s.*, c.course_name, c.course_code, c.course_duration, c.duration_unit
  FROM students s
  LEFT JOIN courses c ON c.course_id = s.course_id
  WHERE s.student_id = p_student_id;
END$$

-- ---------------------------------------------------------------------------
-- 3. Delete a student.
--   'restrict' -> refuse if the student is assigned to a course
--   'cascade'  -> delete regardless; the user account goes via ON DELETE CASCADE
-- ---------------------------------------------------------------------------
CREATE PROCEDURE sp_delete_student(
  IN p_student_id INT,
  IN p_mode       VARCHAR(10)
)
BEGIN
  DECLARE v_course_id INT;
  DECLARE v_found INT;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  IF p_mode IS NULL OR p_mode NOT IN ('restrict', 'cascade') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = "Invalid mode: use 'restrict' or 'cascade'";
  END IF;

  SELECT COUNT(*) INTO v_found FROM students WHERE student_id = p_student_id FOR UPDATE;
  IF v_found = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Student does not exist';
  END IF;

  IF p_mode = 'restrict' THEN
    SELECT course_id INTO v_course_id FROM students WHERE student_id = p_student_id;
    IF v_course_id IS NOT NULL THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Cannot delete: student is assigned to a course (use cascade mode)';
    END IF;
  END IF;

  DELETE FROM students WHERE student_id = p_student_id;

  COMMIT;

  SELECT ROW_COUNT() AS deleted_rows;
END$$

-- ---------------------------------------------------------------------------
-- 4. List all students of a course (read-only, so no transaction needed).
-- ---------------------------------------------------------------------------
CREATE PROCEDURE sp_get_students_by_course(IN p_course_id INT)
BEGIN
  IF NOT EXISTS (SELECT 1 FROM courses WHERE course_id = p_course_id) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Course does not exist';
  END IF;

  SELECT s.*, c.course_name, c.course_code, c.course_duration, c.duration_unit
  FROM students s
  JOIN courses c ON c.course_id = s.course_id
  WHERE s.course_id = p_course_id
  ORDER BY s.last_name, s.first_name;
END$$

DELIMITER ;

-- ===========================================================================
-- TEST CALLS (select a block and run it on its own in Workbench)
-- The hash below is the seed hash for "Student@123".
-- ===========================================================================

-- ---- sp_add_student ----
-- OK: new student on course 1 (returns the student with course details)
-- CALL sp_add_student('Test','User','test.user@example.com','9000000001','2002-01-01',1,
--   'testuser','$2b$10$IiOzKzOopENP5jtYkFah7.KFhvmwiHvYdwMhieTYmIq/KZA42PURy');

-- OK: no course (NULL)
-- CALL sp_add_student('No','Course','no.course@example.com','9000000002','2002-02-02',NULL,
--   'nocourse','$2b$10$IiOzKzOopENP5jtYkFah7.KFhvmwiHvYdwMhieTYmIq/KZA42PURy');

-- FAIL: course 99 does not exist -> "Course does not exist"
-- CALL sp_add_student('Bad','Course','bad.course@example.com','9000000003','2002-03-03',99,
--   'badcourse','$2b$10$IiOzKzOopENP5jtYkFah7.KFhvmwiHvYdwMhieTYmIq/KZA42PURy');

-- FAIL: duplicate email -> Error 1062
-- CALL sp_add_student('Dup','Email','aarav.sharma@example.com','9000000004','2002-04-04',1,
--   'dupemail','$2b$10$IiOzKzOopENP5jtYkFah7.KFhvmwiHvYdwMhieTYmIq/KZA42PURy');

-- FAIL + rollback proof: username 'admin' already exists, so the student insert
-- must be rolled back. The query below should return 0 rows afterwards.
-- CALL sp_add_student('Roll','Back','roll.back@example.com','9000000005','2002-05-05',1,
--   'admin','$2b$10$IiOzKzOopENP5jtYkFah7.KFhvmwiHvYdwMhieTYmIq/KZA42PURy');
-- SELECT * FROM students WHERE email = 'roll.back@example.com';

-- ---- sp_update_student ----
-- OK: move student 1 to course 3 and change the phone
-- CALL sp_update_student(1,'Aarav','Sharma','aarav.sharma@example.com','9111111111','2002-03-15',3);

-- OK: remove student 1's course (NULL)
-- CALL sp_update_student(1,'Aarav','Sharma','aarav.sharma@example.com','9111111111','2002-03-15',NULL);

-- FAIL: student 999 does not exist -> "Student does not exist"
-- CALL sp_update_student(999,'X','Y','x@example.com','9000000006','2002-06-06',1);

-- FAIL: course 99 does not exist -> "Course does not exist"
-- CALL sp_update_student(1,'Aarav','Sharma','aarav.sharma@example.com','9111111111','2002-03-15',99);

-- FAIL: email already used by student 2 -> Error 1062
-- CALL sp_update_student(1,'Aarav','Sharma','diya.patil@example.com','9111111111','2002-03-15',1);

-- ---- sp_delete_student ----
-- FAIL: restrict on a student with a course -> "Cannot delete: ..."
-- (use student 2, who is on course 1)
-- CALL sp_delete_student(2,'restrict');

-- OK: restrict on a student without a course (student 7, Karan)
-- CALL sp_delete_student(7,'restrict');

-- OK: cascade deletes the student and their user account
-- CALL sp_delete_student(2,'cascade');
-- SELECT * FROM users WHERE student_id = 2;   -- should return 0 rows

-- FAIL: unknown student / invalid mode
-- CALL sp_delete_student(999,'cascade');       -- "Student does not exist"
-- CALL sp_delete_student(3,'force');           -- "Invalid mode: ..."

-- ---- sp_get_students_by_course ----
-- OK: students on course 1
-- CALL sp_get_students_by_course(1);

-- OK: another course (course 4 has one student in the seed data)
-- CALL sp_get_students_by_course(4);

-- FAIL: course 99 does not exist -> "Course does not exist"
-- CALL sp_get_students_by_course(99);
