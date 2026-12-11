import FormField from './FormField';
import { todayISO } from '../utils/helpers';

export const EMPTY_STUDENT = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  date_of_birth: '',
  course_id: '',
  username: '',
  password: '',
  confirm: '',
};

// Shared fields for registration and the admin add/edit modal.
// showAccount: username + password; confirm: also ask to retype the password.
export default function StudentForm({ values, errors, onChange, courses, showAccount = false, confirm = false, courseRequired = false }) {
  const field = (name) => ({ name, value: values[name], error: errors[name], onChange });

  return (
    <div className="row g-3">
      <FormField label="First name" className="col-sm-6" {...field('first_name')} autoComplete="given-name" />
      <FormField label="Last name" className="col-sm-6" {...field('last_name')} autoComplete="family-name" />
      <FormField label="Email" type="email" {...field('email')} autoComplete="email" />
      <FormField label="Phone" type="tel" className="col-sm-6" {...field('phone')} placeholder="e.g. 9876543210" autoComplete="tel" />
      <FormField label="Date of birth" type="date" className="col-sm-6" max={todayISO()} {...field('date_of_birth')} />

      <FormField label={courseRequired ? 'Course' : 'Course (optional)'} as="select" {...field('course_id')}>
        <option value="">{courseRequired ? 'Select a course...' : 'No course'}</option>
        {courses.map((c) => (
          <option key={c.course_id} value={c.course_id}>
            {c.course_code} - {c.course_name} ({c.course_duration} {c.duration_unit})
          </option>
        ))}
      </FormField>

      {showAccount && (
        <>
          <FormField label="Username" {...field('username')} autoComplete="username" />
          <FormField label="Password" type="password" className={confirm ? 'col-sm-6' : 'col-12'} {...field('password')} autoComplete="new-password" />
          {confirm && <FormField label="Confirm password" type="password" className="col-sm-6" {...field('confirm')} autoComplete="new-password" />}
        </>
      )}
    </div>
  );
}
