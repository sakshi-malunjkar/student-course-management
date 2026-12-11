import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import client from '../../api/client';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/Spinner';
import StudentFormModal from '../../components/StudentFormModal';
import DeleteStudentModal from '../../components/DeleteStudentModal';
import { formatDate, fullName, getErrorMessage } from '../../utils/helpers';

const clean = (v) => ({
  first_name: v.first_name.trim(),
  last_name: v.last_name.trim(),
  email: v.email.trim(),
  phone: v.phone.trim(),
  date_of_birth: v.date_of_birth,
  course_id: v.course_id ? Number(v.course_id) : null,
});

export default function Students() {
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  // null = closed; { student } = add (student null) or edit
  const [formModal, setFormModal] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [newId, setNewId] = useState(null); // id of the row to highlight after adding

  const load = useCallback(async () => {
    try {
      const [s, c] = await Promise.all([client.get('/students'), client.get('/courses')]);
      setStudents(s.data.data);
      setCourses(c.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      [fullName(s), s.email, s.phone, s.course?.course_code, s.course?.course_name]
        .filter(Boolean)
        .some((x) => x.toLowerCase().includes(q))
    );
  }, [students, search]);

  // Add: POST everything. Edit: PUT only the fields that changed (the API supports partial updates).
  const save = async (values) => {
    const student = formModal.student;
    if (!student) {
      const { data } = await client.post('/students', { ...clean(values), username: values.username.trim(), password: values.password });
      toast.success('Student added.');
      // Briefly highlight the new row
      setNewId(data.data.student_id);
      setTimeout(() => setNewId(null), 2600);
    } else {
      const next = clean(values);
      const changes = {};
      for (const key of Object.keys(next)) {
        if (next[key] !== (student[key] ?? null)) changes[key] = next[key];
      }
      if (Object.keys(changes).length === 0) {
        toast.info('No changes to save.');
        setFormModal(null);
        return;
      }
      await client.put(`/students/${student.student_id}`, changes);
      toast.success('Student updated.');
    }
    setFormModal(null);
    load();
  };

  const onDeleted = () => {
    toast.success(`${fullName(deleting)} was deleted.`);
    setDeleting(null);
    load();
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Students</h1>
        <button className="btn btn-primary" onClick={() => setFormModal({ student: null })}>
          <i className="bi bi-plus-lg me-1"></i>Add student
        </button>
      </div>

      <div className="card content-card">
        <div className="card-body">
          <div className="input-group mb-3">
            <span className="input-group-text"><i className="bi bi-search"></i></span>
            <input className="form-control" placeholder="Search by name, email, phone or course..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          {loading ? (
            <Spinner />
          ) : filtered.length === 0 ? (
            <p className="text-center text-muted py-4 mb-0">{students.length ? 'No students match your search.' : 'No students yet.'}</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th className="d-none d-md-table-cell">Email</th>
                    <th className="d-none d-lg-table-cell">Phone</th>
                    <th className="d-none d-lg-table-cell">Date of birth</th>
                    <th>Course</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Rows fade in one after another; a deleted row slides out before it is removed */}
                  <AnimatePresence>
                  {filtered.map((s, i) => (
                    <motion.tr
                      key={s.student_id}
                      className={s.student_id === newId ? 'row-new' : ''}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0, transition: { duration: 0.3, delay: Math.min(i, 10) * 0.04 } }}
                      exit={{ opacity: 0, x: -30, transition: { duration: 0.25 } }}
                    >
                      <td>
                        <div className="fw-medium">{fullName(s)}</div>
                        <div className="small text-muted d-md-none">{s.email}</div>
                      </td>
                      <td className="d-none d-md-table-cell">{s.email}</td>
                      <td className="d-none d-lg-table-cell">{s.phone}</td>
                      <td className="d-none d-lg-table-cell">{formatDate(s.date_of_birth)}</td>
                      <td>
                        {s.course ? (
                          <>
                            <span className="badge text-bg-primary me-1">{s.course.course_code}</span>
                            <span className="d-none d-xl-inline small text-muted">{s.course.course_name}</span>
                          </>
                        ) : (
                          <span className="badge text-bg-secondary">No course</span>
                        )}
                      </td>
                      <td className="text-end text-nowrap">
                        <button className="btn btn-sm btn-outline-primary me-1" title="Edit" onClick={() => setFormModal({ student: s })}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-danger" title="Delete" onClick={() => setDeleting(s)}>
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {formModal && (
          <StudentFormModal key="form" student={formModal.student} courses={courses} onSave={save} onClose={() => setFormModal(null)} />
        )}
        {deleting && <DeleteStudentModal key="delete" student={deleting} onClose={() => setDeleting(null)} onDeleted={onDeleted} />}
      </AnimatePresence>
    </>
  );
}
