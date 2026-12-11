import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
import client from '../../api/client';
import Spinner from '../../components/Spinner';
import CountUp from '../../components/CountUp';
import { getErrorMessage } from '../../utils/helpers';
import { fadeUp, stagger } from '../../utils/motion';

function StatCard({ icon, color, label, value, to, reduce }) {
  return (
    <motion.div variants={fadeUp} className="col-sm-6 col-lg-4">
      {/* Slight 3D tilt toward the mouse; off for reduced-motion users */}
      <Tilt tiltEnable={!reduce} tiltMaxAngleX={8} tiltMaxAngleY={8} scale={1.02} transitionSpeed={800} perspective={900} className="h-100">
        <Link to={to} className="text-decoration-none text-reset">
          <div className="card stat-card h-100">
            <div className="card-body d-flex align-items-center">
              <div className={`stat-icon bg-${color}-subtle text-${color} me-3`}>
                <i className={`bi ${icon}`}></i>
              </div>
              <div>
                <div className="text-muted small">{label}</div>
                <div className="h2 mb-0"><CountUp value={value} /></div>
              </div>
            </div>
          </div>
        </Link>
      </Tilt>
    </motion.div>
  );
}

// Horizontal bars (students per course) that grow in from the left
function CourseChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="card content-card mt-4">
      <div className="card-body">
        <h2 className="h5 mb-3"><i className="bi bi-bar-chart-fill text-primary me-2"></i>Students per course</h2>
        {data.map((d, i) => (
          <div key={d.label} className="mb-3">
            <div className="d-flex justify-content-between small mb-1">
              <span className="text-truncate me-2">{d.label}</span>
              <strong>{d.count}</strong>
            </div>
            <div className="bar-track" role="img" aria-label={`${d.label}: ${d.count} students`}>
              <motion.div
                className={`bar-fill ${d.muted ? 'muted' : ''}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: d.count / max }}
                style={{ width: '100%' }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: 0.3 + i * 0.08 }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const reduce = useReducedMotion();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([client.get('/students'), client.get('/courses')])
      .then(([students, courses]) => {
        const list = students.data.data;
        const unassigned = list.filter((s) => !s.course_id).length;
        const perCourse = courses.data.data.map((c) => ({
          label: `${c.course_code} - ${c.course_name}`,
          count: list.filter((s) => s.course_id === c.course_id).length,
        }));
        if (unassigned > 0) perCourse.push({ label: 'No course', count: unassigned, muted: true });
        setStats({ students: list.length, courses: courses.data.data.length, unassigned, perCourse });
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!stats) return <Spinner />;

  return (
    <>
      <h1 className="h3 mb-4">Admin Dashboard</h1>
      <motion.div className="row g-4" variants={stagger(0.1, 0.05)} initial="hidden" animate="show">
        <StatCard reduce={reduce} icon="bi-people-fill" color="primary" label="Total students" value={stats.students} to="/admin/students" />
        <StatCard reduce={reduce} icon="bi-journal-bookmark-fill" color="success" label="Total courses" value={stats.courses} to="/admin/courses" />
        <StatCard reduce={reduce} icon="bi-person-exclamation" color="warning" label="Students without a course" value={stats.unassigned} to="/admin/students" />
      </motion.div>
      {stats.perCourse.length > 0 && <CourseChart data={stats.perCourse} />}
    </>
  );
}
