import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import AnimatedOutlet from './AnimatedOutlet';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useMediaQuery from '../hooks/useMediaQuery';
import { homePathFor } from '../utils/helpers';

const LINKS = {
  admin: [
    { to: '/admin', label: 'Dashboard', icon: 'bi-speedometer2', end: true },
    { to: '/admin/students', label: 'Students', icon: 'bi-people' },
    { to: '/admin/courses', label: 'Courses', icon: 'bi-journal-bookmark' },
  ],
  student: [{ to: '/profile', label: 'My Profile', icon: 'bi-person-circle' }],
};

// Sidebar contents, shared by the fixed desktop sidebar and the mobile drawer
function SidebarContent({ user, onNavigate, onLogout }) {
  return (
    <>
      <Link to={homePathFor(user.role)} className="text-white text-decoration-none fs-5 fw-semibold px-2 mb-4" onClick={onNavigate}>
        <i className="bi bi-mortarboard-fill me-2"></i>EduManage
      </Link>

      <nav className="flex-grow-1" aria-label="Main">
        {LINKS[user.role].map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className="side-link" onClick={onNavigate}>
            {({ isActive }) => (
              <>
                {/* One indicator that slides between whichever link is active */}
                {isActive && (
                  <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
                )}
                <span className="side-label"><i className={`bi ${l.icon} me-2`}></i>{l.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-top border-light border-opacity-25 pt-3 px-2">
        <div className="small mb-2">
          <i className="bi bi-person me-1"></i>{user.username}
          <span className="badge text-bg-light ms-2 text-capitalize">{user.role}</span>
        </div>
        <button className="btn btn-outline-light btn-sm w-100" onClick={onLogout}>
          <i className="bi bi-box-arrow-right me-1"></i>Logout
        </button>
      </div>
    </>
  );
}

// Shell for logged-in pages: sidebar on desktop, top bar + slide-in drawer on mobile
export default function AppLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [open, setOpen] = useState(false);

  // Close the drawer with Escape
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const handleLogout = () => {
    logout();
    toast.info('You have been logged out.');
    navigate('/login');
  };

  const content = <SidebarContent user={user} onNavigate={() => setOpen(false)} onLogout={handleLogout} />;

  return (
    <>
      {isDesktop ? (
        <aside className="app-sidebar">{content}</aside>
      ) : (
        <>
          <header className="app-topbar d-flex align-items-center justify-content-between px-3 py-2">
            <span className="fw-semibold"><i className="bi bi-mortarboard-fill me-2"></i>EduManage</span>
            <button className="btn btn-outline-light btn-sm" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
              <i className="bi bi-list fs-5"></i>
            </button>
          </header>

          <AnimatePresence>
            {open && (
              <>
                <motion.div
                  key="overlay"
                  className="drawer-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setOpen(false)}
                />
                <motion.aside
                  key="drawer"
                  className="app-sidebar"
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                >
                  {content}
                </motion.aside>
              </>
            )}
          </AnimatePresence>
        </>
      )}

      <main className="app-main">
        <AnimatedOutlet />
      </main>
    </>
  );
}
