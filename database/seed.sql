-- Sample data. Run schema.sql first.
-- Passwords (bcrypt, cost 10):
--   admin            -> Admin@123
--   all student users -> Student@123

USE student_course_db;

INSERT INTO courses (course_name, course_code, course_duration, duration_unit) VALUES
  ('Full Stack Web Development', 'FSWD101', 6,  'months'),
  ('Data Science Fundamentals',  'DS201',   12, 'weeks'),
  ('Cyber Security Essentials',  'CS301',   4,  'months'),
  ('Cloud Computing with AWS',   'CC401',   8,  'weeks');

-- Students 7 and 8 have no course yet
INSERT INTO students (first_name, last_name, email, phone, date_of_birth, course_id) VALUES
  ('Aarav',  'Sharma',  'aarav.sharma@example.com',  '9876543210', '2002-03-15', 1),
  ('Diya',   'Patil',   'diya.patil@example.com',    '9876543211', '2001-07-22', 1),
  ('Rohan',  'Mehta',   'rohan.mehta@example.com',   '9876543212', '2003-01-09', 2),
  ('Sneha',  'Kulkarni','sneha.kulkarni@example.com','9876543213', '2002-11-30', 2),
  ('Vikram', 'Singh',   'vikram.singh@example.com',  '9876543214', '2000-05-18', 3),
  ('Ananya', 'Iyer',    'ananya.iyer@example.com',   '9876543215', '2002-09-04', 4),
  ('Karan',  'Desai',   'karan.desai@example.com',   '9876543216', '2003-12-27', NULL),
  ('Meera',  'Joshi',   'meera.joshi@example.com',   '9876543217', '2001-02-14', NULL);

-- One admin (no student) plus one account per student
INSERT INTO users (username, password_hash, role, student_id) VALUES
  ('admin',  '$2b$10$EE1XUq0v15niJESv3ffsl.JR5zgbtZdha8kvVsJUTjWJG.vh1GMqm', 'admin',   NULL),
  ('aarav',  '$2b$10$IiOzKzOopENP5jtYkFah7.KFhvmwiHvYdwMhieTYmIq/KZA42PURy', 'student', 1),
  ('diya',   '$2b$10$k7DQT3NUYKc/SknyUFzOl.1dQK8MdxetRl.u6y5kBmu6ZrMFlaUNC', 'student', 2),
  ('rohan',  '$2b$10$CgBGOEoL213lY2U1YBvTOuThh408PzhruUOA.xS2pQs69Yo/jGUau', 'student', 3),
  ('sneha',  '$2b$10$LdbPjgvPj8PTDQ4UIJKHgOa5aqXR2An16JSnmjkiG7dQLBRA/pN/K', 'student', 4),
  ('vikram', '$2b$10$.5Rnv73sNEElrTR76CkMZeZlQ0RiZQNZSi02EP/jLqEXpHhqzhWCy', 'student', 5),
  ('ananya', '$2b$10$.9sx6qdLcDfSk2F9qYyaiezz1DKrO.7UF6H.yj9MVl.tp5vc7ecu2', 'student', 6),
  ('karan',  '$2b$10$4tOixYMUIP.jd8jI9kpVK.4s1Lr6Whyz13u65oxrFsj0Pyio.SHeO', 'student', 7),
  ('meera',  '$2b$10$Cec.xMHzSE9bI2v3olDlyOyjhPgG3L3Q4YScxjgHTqr0pKnWJ39Du', 'student', 8);
