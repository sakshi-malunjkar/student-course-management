import { AnimatePresence, motion } from 'framer-motion';
import { useLocation, useOutlet } from 'react-router-dom';
import { pageVariants } from '../utils/motion';

// Renders the current child route with a fade + slight slide between pages.
// useOutlet() is read once per render, so the old page stays on screen while it animates out.
export default function AnimatedOutlet({ className }) {
  const location = useLocation();
  const outlet = useOutlet();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={location.pathname} className={className} variants={pageVariants} initial="initial" animate="animate" exit="exit">
        {outlet}
      </motion.div>
    </AnimatePresence>
  );
}
