import { useState } from 'react';
import Modal from './Modal';
import Spinner from './Spinner';
import FormField from './FormField';
import { validateCourse } from '../utils/validation';
import { getErrorCode, getErrorMessage } from '../utils/helpers';

const EMPTY = { course_name: '', course_code: '', course_duration: '', duration_unit: 'months' };

// Add-course dialog. `onSave(payload)` must throw on API failure.
export default function CourseFormModal({ onSave, onClose }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const onChange = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validateCourse(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    setServerError('');
    try {
      await onSave({
        course_name: values.course_name.trim(),
        course_code: values.course_code.trim(),
        course_duration: Number(values.course_duration),
        duration_unit: values.duration_unit,
      });
    } catch (err) {
      if (getErrorCode(err) === 'COURSE_CODE_EXISTS') setErrors({ course_code: getErrorMessage(err) });
      else setServerError(getErrorMessage(err));
      setBusy(false);
    }
  };

  const field = (name) => ({ name, value: values[name], error: errors[name], onChange });

  return (
    <Modal
      title="Add course"
      onClose={onClose}
      busy={busy}
      footer={
        <>
          <button type="button" className="btn btn-light" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" form="course-form" className="btn btn-primary" disabled={busy}>
            {busy && <Spinner small />}Add course
          </button>
        </>
      }
    >
      {serverError && <div className="alert alert-danger py-2">{serverError}</div>}
      <form id="course-form" onSubmit={submit} noValidate>
        <div className="row g-3">
          <FormField label="Course name" {...field('course_name')} />
          <FormField label="Course code" className="col-sm-6" {...field('course_code')} placeholder="e.g. FSWD101" />
          <FormField label="Duration" type="number" min="1" className="col-sm-3 col-6" {...field('course_duration')} />
          <FormField label="Unit" as="select" className="col-sm-3 col-6" {...field('duration_unit')}>
            <option value="weeks">weeks</option>
            <option value="months">months</option>
          </FormField>
        </div>
      </form>
    </Modal>
  );
}
