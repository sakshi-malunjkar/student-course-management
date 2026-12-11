import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
import client from '../../api/client';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/Spinner';
import CourseFormModal from '../../components/CourseFormModal';
import { formatDuration, fullName, getErrorMessage } from '../../utils/helpers';
import { fadeUp, stagger } from '../../utils/motion';

export default function Courses() {
  const toast = useToast();
  const reduce = useReducedMotion();
  const [courses, setCourses] = useState([]);
  const [counts, setCounts] = useState({}); // course_id -> number of enrolled students
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const [selected, setSelected] = useState(null);
  const [enrolled, setEnrolled] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const load = useCallback(async () => {
    try {
      const [c, s] = await Promise.all([client.get('/courses'), client.get('/students')]);
      const tally = {};
      s.data.data.forEach((st) => {
        if (st.course_id) tally[st.course_id] = (tally[st.course_id] || 0) + 1;
      });
      setCourses(c.data.data);
      setCounts(tally);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const selectCourse = async (course) => {
    setSelected(course);
    setLoadingStudents(true);
    try {
      const { data } = await client.get(`/courses/${course.course_id}/students`);
      setEnrolled(data.data);
    } catch (err) {
      setEnrolled([]);
      toast.error(getErrorMessage(err));
    } finally {
      setLoadingStudents(false);
    }
  };

  const addCourse = async (payload) => {
    await client.post('/courses', payload);
    toast.success('Course added.');
    setShowAdd(false);
    load();
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Courses</h1>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <i className="bi bi-plus-lg me-1"></i>Add course
        </button>
      </div>

      <div className="row g-4">
        <div className="col-xl-7">
          {loading ? (
            <Spinner />
          ) : courses.length === 0 ? (
            <div className="card content-card"><div className="card-body text-center text-muted py-5">No courses yet.</div></div>
          ) : (
            <motion.div className="row g-3" variants={stagger(0.06, 0.05)} initial="hidden" animate="show">
              {courses.map((c) => (
                <motion.div key={c.course_id} className="col-sm-6" variants={fadeUp}>
                  {/* 3D tilt with a moving glare; the shadow lifts on hover (see .course-card in index.css) */}
                  <Tilt
                    tiltEnable={!reduce}
                    glareEnable={!reduce}
                    glareMaxOpacity={0.25}
                    glareBorderRadius="1rem"
                    tiltMaxAngleX={10}
                    tiltMaxAngleY={10}
                    scale={1.03}
                    perspective={900}
                    transitionSpeed={900}
                    className="h-100"
                  >
                    <div
                      className={`course-card p-3 ${selected?.course_id === c.course_id ? 'selected' : ''}`}
                      role="button"
                      tabIndex={0}
                      aria-pressed={selected?.course_id === c.course_id}
                      onClick={() => selectCourse(c)}
                      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), selectCourse(c))}
                    >
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <span className="badge text-bg-primary">{c.course_code}</span>
                        <span className="small text-muted"><i className="bi bi-clock me-1"></i>{formatDuration(c)}</span>
                      </div>
                      <h2 className="h6 mb-3">{c.course_name}</h2>
                      <div className="text-muted small">
                        <i className="bi bi-people me-1"></i>{counts[c.course_id] || 0} enrolled
                      </div>
                    </div>
                  </Tilt>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        <div className="col-xl-5">
          <div className="card content-card">
            <div className="card-body">
              {!selected ? (
                <p className="text-muted text-center py-4 mb-0">
                  <i className="bi bi-hand-index d-block fs-2 mb-2"></i>Click a course to see its enrolled students.
                </p>
              ) : (
                <>
                  <h2 className="h5 mb-1">{selected.course_name}</h2>
                  <p className="text-muted small mb-3">{selected.course_code} &middot; {formatDuration(selected)}</p>
                  {loadingStudents ? (
                    <Spinner />
                  ) : enrolled.length === 0 ? (
                    <p className="text-muted mb-0">No students are enrolled in this course.</p>
                  ) : (
                    <motion.ul
                      key={selected.course_id}
                      className="list-group list-group-flush"
                      variants={stagger(0.05, 0)}
                      initial="hidden"
                      animate="show"
                    >
                      {enrolled.map((s) => (
                        <motion.li key={s.student_id} variants={fadeUp} className="list-group-item px-0">
                          <div className="fw-medium">{fullName(s)}</div>
                          <div className="small text-muted text-break">{s.email} &middot; {s.phone}</div>
                        </motion.li>
                      ))}
                    </motion.ul>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showAdd && <CourseFormModal key="add-course" onSave={addCourse} onClose={() => setShowAdd(false)} />}
      </AnimatePresence>
    </>
  );
}
