import { useState } from 'react';
import Modal from './Modal';
import Spinner from './Spinner';
import StudentForm, { EMPTY_STUDENT } from './StudentForm';
import { validateStudent } from '../utils/validation';
import { getErrorCode, getErrorMessage } from '../utils/helpers';

const FIELD_ERRORS = {
  EMAIL_EXISTS: 'email',
  USERNAME_EXISTS: 'username',
  COURSE_NOT_FOUND: 'course_id',
};

// Add (student = null) or edit a student. `onSave(values)` must throw on API failure;
// this modal then shows the error and stays open.
export default function StudentFormModal({ student, courses, onSave, onClose }) {
  const isEdit = !!student;

  const [values, setValues] = useState(
    isEdit
      ? { ...EMPTY_STUDENT, ...student, course_id: student.course_id ? String(student.course_id) : '' }
      : EMPTY_STUDENT
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const onChange = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validateStudent(values, { account: !isEdit });
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    setServerError('');
    try {
      await onSave(values);
    } catch (err) {
      const field = FIELD_ERRORS[getErrorCode(err)];
      if (field) setErrors({ [field]: getErrorMessage(err) });
      else setServerError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Modal
      title={isEdit ? `Edit ${student.first_name} ${student.last_name}` : 'Add student'}
      onClose={onClose}
      busy={busy}
      size="modal-lg"
      footer={
        <>
          <button type="button" className="btn btn-light" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" form="student-form" className="btn btn-primary" disabled={busy}>
            {busy && <Spinner small />}{isEdit ? 'Save changes' : 'Add student'}
          </button>
        </>
      }
    >
      {serverError && <div className="alert alert-danger py-2">{serverError}</div>}
      <form id="student-form" onSubmit={submit} noValidate>
        <StudentForm values={values} errors={errors} onChange={onChange} courses={courses} showAccount={!isEdit} />
      </form>
    </Modal>
  );
}
