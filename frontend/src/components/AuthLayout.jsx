import { Component, lazy, Suspense } from 'react';
import { useReducedMotion } from 'framer-motion';
import AnimatedOutlet from './AnimatedOutlet';
import useMediaQuery from '../hooks/useMediaQuery';

// The 3D bundle (three.js) is only downloaded when the scene is actually shown
const AuthScene = lazy(() => import('./AuthScene'));

// If WebGL is unavailable the panel simply keeps its plain gradient
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.error('3D scene failed to render, using the plain gradient:', error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// Split layout for /login and /register: animated gradient + 3D panel on the left, form on the right
export default function AuthLayout() {
  const reduceMotion = useReducedMotion();
  const isWide = useMediaQuery('(min-width: 768px)');
  const show3D = isWide && !reduceMotion;
  // Follow the system theme; data-bs-theme makes Bootstrap's card/inputs dark inside this layout
  const dark = useMediaQuery('(prefers-color-scheme: dark)');

  return (
    <div className="auth-shell" data-bs-theme={dark ? 'dark' : 'light'}>
      <aside className="auth-panel gradient-animated">
        {show3D && (
          <SceneBoundary>
            <Suspense fallback={null}>
              <AuthScene dark={dark} />
            </Suspense>
          </SceneBoundary>
        )}
        <div className="auth-panel-content">
          <div className="d-flex align-items-center fs-4 fw-semibold">
            <i className="bi bi-mortarboard-fill me-2"></i>EduManage
          </div>
          <p className="mt-3 mb-0 opacity-75 d-none d-md-block" style={{ maxWidth: 320 }}>
            Student and course management, made simple.
          </p>
        </div>
      </aside>

      <section className="auth-form-side gradient-soft">
        <AnimatedOutlet className="w-100 d-flex justify-content-center" />
      </section>
    </div>
  );
}
