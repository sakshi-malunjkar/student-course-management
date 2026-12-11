import { todayISO } from './helpers';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s()]{7,20}$/;
const USERNAME_RE = /^[A-Za-z0-9_.-]{3,50}$/;

// Mirrors the backend rules so users get instant feedback; the server still validates.
// options: { account: bool, confirm: bool, courseRequired: bool }
export const validateStudent = (v, { account = false, confirm = false, courseRequired = false } = {}) => {
  const e = {};

  if (!v.first_name.trim()) e.first_name = 'First name is required';
  else if (v.first_name.trim().length > 50) e.first_name = 'Max 50 characters';

  if (!v.last_name.trim()) e.last_name = 'Last name is required';
  else if (v.last_name.trim().length > 50) e.last_name = 'Max 50 characters';

  if (!v.email.trim()) e.email = 'Email is required';
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address';
  else if (v.email.trim().length > 100) e.email = 'Max 100 characters';

  if (!v.phone.trim()) e.phone = 'Phone is required';
  else if (!PHONE_RE.test(v.phone.trim())) e.phone = 'Use 7-20 characters: digits, +, -, spaces, brackets';

  if (!v.date_of_birth) e.date_of_birth = 'Date of birth is required';
  else if (v.date_of_birth > todayISO()) e.date_of_birth = 'Date of birth cannot be in the future';

  if (courseRequired && !v.course_id) e.course_id = 'Please choose a course';

  if (account) {
    if (!v.username.trim()) e.username = 'Username is required';
    else if (!USERNAME_RE.test(v.username.trim())) e.username = '3-50 characters: letters, numbers, _ . -';

    if (!v.password) e.password = 'Password is required';
    else if (v.password.length < 8) e.password = 'At least 8 characters';
    else if (v.password.length > 72) e.password = 'At most 72 characters';

    if (confirm && v.password && v.confirm !== v.password) e.confirm = 'Passwords do not match';
  }

  return e;
};

export const validateCourse = (v) => {
  const e = {};
  if (!v.course_name.trim()) e.course_name = 'Course name is required';
  else if (v.course_name.trim().length > 100) e.course_name = 'Max 100 characters';

  if (!v.course_code.trim()) e.course_code = 'Course code is required';
  else if (v.course_code.trim().length > 20) e.course_code = 'Max 20 characters';

  const n = Number(v.course_duration);
  if (!v.course_duration) e.course_duration = 'Duration is required';
  else if (!Number.isInteger(n) || n < 1) e.course_duration = 'Must be a whole number of 1 or more';

  return e;
};
