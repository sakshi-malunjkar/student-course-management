// Shared framer-motion variants. All durations stay between 0.2s and 0.6s.

// Parent that staggers its children
export const stagger = (delay = 0.07, delayChildren = 0.1) => ({
  hidden: {},
  show: { transition: { staggerChildren: delay, delayChildren } },
});

// Child that fades up
export const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

// Page transition (fade + slight slide)
export const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2, ease: 'easeIn' } },
};
