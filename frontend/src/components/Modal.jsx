import { useEffect } from 'react';
import { motion, useAnimationControls } from 'framer-motion';

const SHAKE = [0, -10, 10, -8, 8, -4, 4, 0];

// Bootstrap-styled modal driven by React state (no Bootstrap JS needed).
// Scales/fades in and out: the parent must render it inside <AnimatePresence> for the exit animation.
// `busy` blocks closing while a request is in flight. Increase `shakeKey` to shake the dialog.
export default function Modal({ title, onClose, children, footer, size = '', busy = false, shakeKey = 0 }) {
  const shake = useAnimationControls();

  const close = () => {
    if (!busy) onClose();
  };

  // Lock page scroll and close on Escape
  useEffect(() => {
    document.body.classList.add('modal-open');
    const onKey = (e) => e.key === 'Escape' && !busy && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('modal-open');
      document.removeEventListener('keydown', onKey);
    };
  }, [busy, onClose]);

  // Gentle horizontal shake (skipped automatically for reduced-motion users)
  useEffect(() => {
    if (shakeKey > 0) shake.start({ x: SHAKE, transition: { duration: 0.5, ease: 'easeInOut' } });
  }, [shakeKey, shake]);

  return (
    <>
      <motion.div
        className="modal show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onMouseDown={(e) => e.target === e.currentTarget && close()}
      >
        <motion.div
          className={`modal-dialog modal-dialog-centered modal-dialog-scrollable ${size}`}
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 8 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <motion.div className="modal-content border-0 shadow" animate={shake}>
            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={close} disabled={busy}></button>
            </div>
            <div className="modal-body">{children}</div>
            {footer && <div className="modal-footer">{footer}</div>}
          </motion.div>
        </motion.div>
      </motion.div>
      <motion.div
        className="modal-backdrop show"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      />
    </>
  );
}
