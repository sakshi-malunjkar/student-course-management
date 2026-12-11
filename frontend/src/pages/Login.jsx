import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fadeUp, stagger } from '../utils/motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';
import { getErrorMessage, homePathFor } from '../utils/helpers';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.username.trim()) next.username = 'Username is required';
    if (!form.password) next.password = 'Password is required';
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    setServerError('');
    try {
      const user = await login(form.username.trim(), form.password);
      toast.success(`Welcome back, ${user.username}!`);
      navigate(homePathFor(user.role), { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <motion.div
      className="card auth-card shadow-sm border-0"
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      {/* Children fade up one after another */}
      <motion.div className="card-body p-4 p-md-5" variants={stagger(0.07, 0.15)} initial="hidden" animate="show">
        <motion.div variants={fadeUp} className="text-center mb-4">
          <i className="bi bi-mortarboard-fill display-5 text-primary"></i>
          <h1 className="h4 mt-2 mb-1">Welcome back</h1>
          <p className="text-muted small mb-0">Log in to manage students and courses</p>
        </motion.div>

        {location.state?.registered && (
          <div className="alert alert-success py-2">Registration successful. Please log in.</div>
        )}
        {serverError && <div className="alert alert-danger py-2">{serverError}</div>}

        <form onSubmit={onSubmit} noValidate>
          <motion.div variants={fadeUp} className="mb-3">
            <label htmlFor="username" className="form-label">Username</label>
            <input id="username" name="username" className={`form-control ${errors.username ? 'is-invalid' : ''}`}
              value={form.username} onChange={onChange} autoComplete="username" autoFocus />
            {errors.username && <div className="invalid-feedback">{errors.username}</div>}
          </motion.div>
          <motion.div variants={fadeUp} className="mb-4">
            <label htmlFor="password" className="form-label">Password</label>
            <input id="password" name="password" type="password" className={`form-control ${errors.password ? 'is-invalid' : ''}`}
              value={form.password} onChange={onChange} autoComplete="current-password" />
            {errors.password && <div className="invalid-feedback">{errors.password}</div>}
          </motion.div>
          <motion.div variants={fadeUp}>
            <button className="btn btn-primary w-100" disabled={busy}>
              {busy && <Spinner small />}Log in
            </button>
          </motion.div>
        </form>

        <motion.p variants={fadeUp} className="text-center text-muted small mt-4 mb-0">
          New student? <Link to="/register">Create an account</Link>
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
