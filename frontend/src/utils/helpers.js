// Human-readable message from an axios error (backend format: { error: { code, message } })
export const getErrorMessage = (err) => {
  if (err.response?.data?.error?.message) return err.response.data.error.message;
  if (err.request && !err.response) return 'Cannot reach the server. Is the backend running?';
  return 'Something went wrong. Please try again.';
};

export const getErrorCode = (err) => err.response?.data?.error?.code;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// 'YYYY-MM-DD' -> '15 Mar 2002' (string parsing avoids timezone shifts)
export const formatDate = (value) => {
  if (!value) return '-';
  const [y, m, d] = value.slice(0, 10).split('-');
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
};

export const formatDuration = (course) => `${course.course_duration} ${course.duration_unit}`;

export const fullName = (s) => `${s.first_name} ${s.last_name}`;

export const initials = (s) => `${s.first_name[0] || ''}${s.last_name[0] || ''}`.toUpperCase();

export const homePathFor = (role) => (role === 'admin' ? '/admin' : '/profile');

export const todayISO = () => new Date().toISOString().slice(0, 10);
