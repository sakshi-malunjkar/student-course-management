import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fadeUp, stagger } from '../utils/motion';
import client from '../api/client';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';
import StudentForm, { EMPTY_STUDENT } from '../components/StudentForm';
import { validateStudent } from '../utils/validation';
import { getErrorCode, getErrorMessage } from '../utils/helpers';

// Server error codes that belong to a specific input
const FIELD_ERRORS = {
  EMAIL_EXISTS: 'email',
  USERNAME_EXISTS: 'username',
  COURSE_NOT_FOUND: 'course_id',
};

export default function Register() {
  const toast = useToast();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [values, setValues] = useState(EMPTY_STUDENT);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  // Course dropdown comes from the public endpoint
  useEffect(() => {
    client
      .get('/courses')
      .then(({ data }) => setCourses(data.data))
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const onChange = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validateStudent(values, { account: true, confirm: true, courseRequired: true });
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    setServerError('');
    try {
      await client.post('/auth/register', {
        first_name: values.first_name.trim(),
        last_name: values.last_name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        date_of_birth: values.date_of_birth,
        course_id: Number(values.course_id),
        username: values.username.trim(),
        password: values.password,
      });
      toast.success('Account created! You can now log in.');
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      const field = FIELD_ERRORS[getErrorCode(err)];
      if (field) setErrors({ [field]: getErrorMessage(err) });
      else setServerError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <motion.div
      className="card auth-card auth-card-wide shadow-sm border-0"
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      <div className="card-body p-4 p-md-5">
        <div className="text-center mb-4">
          <i className="bi bi-person-plus-fill display-5 text-primary"></i>
          <h1 className="h4 mt-2 mb-1">Student registration</h1>
          <p className="text-muted small mb-0">Create your account and pick a course</p>
        </div>

        {loadError && <div className="alert alert-danger py-2">Could not load courses: {loadError}</div>}
        {serverError && <div className="alert alert-danger py-2">{serverError}</div>}

        {loading ? (
          <Spinner />
        ) : (
          // Each FormField fades up in turn (see FormField's variants)
          <motion.form onSubmit={onSubmit} noValidate variants={stagger(0.05, 0.05)} initial="hidden" animate="show">
            <StudentForm values={values} errors={errors} onChange={onChange} courses={courses} showAccount confirm courseRequired />
            <motion.div variants={fadeUp}>
              <button className="btn btn-primary w-100 mt-4" disabled={busy || !!loadError}>
                {busy && <Spinner small />}Register
              </button>
            </motion.div>
          </motion.form>
        )}

        <p className="text-center text-muted small mt-4 mb-0">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </div>
    </motion.div>
  );
}
