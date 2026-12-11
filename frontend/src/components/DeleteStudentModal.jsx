import { useState } from 'react';
import client from '../api/client';
import Modal from './Modal';
import Spinner from './Spinner';
import { fullName, getErrorCode, getErrorMessage } from '../utils/helpers';

// Lets the admin choose Restrict or Cascade. A 409 from "restrict" is shown inside the dialog.
export default function DeleteStudentModal({ student, onClose, onDeleted }) {
  const [mode, setMode] = useState('restrict');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null); // { message, blocked }
  const [shake, setShake] = useState(0); // bumped on a 409 so the dialog shakes

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await client.delete(`/students/${student.student_id}`, { params: { mode } });
      onDeleted();
    } catch (err) {
      const blocked = getErrorCode(err) === 'STUDENT_HAS_COURSE';
      setError({ message: getErrorMessage(err), blocked });
      if (blocked) setShake((n) => n + 1);
      setBusy(false);
    }
  };

  const option = (value, title, text, danger) => (
    <label className={`mode-option d-block mb-2 ${mode === value ? 'selected' : ''} ${danger ? 'danger' : ''}`}>
      <input type="radio" className="form-check-input me-2" name="mode" checked={mode === value} onChange={() => setMode(value)} disabled={busy} />
      <strong>{title}</strong>
      <div className="small text-muted ms-4">{text}</div>
    </label>
  );

  return (
    <Modal
      title="Delete student"
      onClose={onClose}
      busy={busy}
      shakeKey={shake}
      footer={
        <>
          <button className="btn btn-light" onClick={onClose} disabled={busy}>Cancel</button>
          <button className={`btn ${mode === 'cascade' ? 'btn-danger' : 'btn-primary'}`} onClick={confirm} disabled={busy}>
            {busy && <Spinner small />}Delete ({mode})
          </button>
        </>
      }
    >
      <p>
        You are about to delete <strong>{fullName(student)}</strong> ({student.email}).
        {student.course && <> They are enrolled in <strong>{student.course.course_code}</strong>.</>}
      </p>

      {option('restrict', 'Restrict (safe)', 'Only delete if the student has no course assigned.', false)}
      {option('cascade', 'Cascade', 'Delete the student and their login account, even if they have a course. This cannot be undone.', true)}

      {error && (
        <div className="alert alert-danger mt-3 mb-0">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error.message}
          {error.blocked && <div className="small mt-1">Choose Cascade to delete anyway, or remove the student's course first (Edit).</div>}
        </div>
      )}
    </Modal>
  );
}
