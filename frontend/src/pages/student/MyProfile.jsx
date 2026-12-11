import { useEffect, useState } from 'react';
import client from '../../api/client';
import Spinner from '../../components/Spinner';
import { formatDate, formatDuration, fullName, getErrorMessage, initials } from '../../utils/helpers';

// One label/value row
const Row = ({ icon, label, children }) => (
  <div className="d-flex py-2 border-bottom">
    <div className="text-muted" style={{ width: 150 }}>
      <i className={`bi ${icon} me-2`}></i>{label}
    </div>
    <div className="fw-medium text-break">{children}</div>
  </div>
);

export default function MyProfile() {
  const [student, setStudent] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    client
      .get('/students/me')
      .then(({ data }) => setStudent(data.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!student) return <Spinner />;

  const { course } = student;

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <h1 className="h3 mb-4">My Profile</h1>

        <div className="card content-card mb-4">
          <div className="card-body p-4">
            <div className="d-flex align-items-center mb-3">
              <div className="avatar me-3">{initials(student)}</div>
              <div>
                <h2 className="h4 mb-0">{fullName(student)}</h2>
                <span className="text-muted small">Student ID #{student.student_id}</span>
              </div>
            </div>
            <Row icon="bi-envelope" label="Email">{student.email}</Row>
            <Row icon="bi-telephone" label="Phone">{student.phone}</Row>
            <Row icon="bi-calendar-event" label="Date of birth">{formatDate(student.date_of_birth)}</Row>
          </div>
        </div>

        <div className="card content-card">
          <div className="card-body p-4">
            <h2 className="h5 mb-3"><i className="bi bi-journal-bookmark me-2 text-primary"></i>My Course</h2>
            {course ? (
              <>
                <Row icon="bi-book" label="Course">{course.course_name}</Row>
                <Row icon="bi-hash" label="Code"><span className="badge text-bg-primary">{course.course_code}</span></Row>
                <Row icon="bi-clock" label="Duration">{formatDuration(course)}</Row>
              </>
            ) : (
              <div className="text-muted">You are not enrolled in a course yet. Please contact an administrator.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
