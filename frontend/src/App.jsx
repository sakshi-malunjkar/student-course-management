import { Navigate, Route, Routes } from 'react-router-dom';
import Spinner from './components/Spinner';
import AuthLayout from './components/AuthLayout';
import AppLayout from './components/AppLayout';
import ProtectedRoute, { PublicOnlyRoute } from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import { homePathFor } from './utils/helpers';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/admin/Dashboard';
import Students from './pages/admin/Students';
import Courses from './pages/admin/Courses';
import MyProfile from './pages/student/MyProfile';
import NotFound from './pages/NotFound';

export default function App() {
  const { user, ready } = useAuth();

  // Wait while a stored token is re-checked, so protected pages don't flash the login page
  if (!ready) return <Spinner />;

  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? homePathFor(user.role) : '/login'} replace />} />

      {/* Public pages share the split 3D layout */}
      <Route element={<PublicOnlyRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
      </Route>

      {/* Logged-in pages share the sidebar layout; each group is limited to its role */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/students" element={<Students />} />
            <Route path="/admin/courses" element={<Courses />} />
          </Route>
          <Route element={<ProtectedRoute roles={['student']} />}>
            <Route path="/profile" element={<MyProfile />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
