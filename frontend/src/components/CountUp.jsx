import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

// Counts from 0 up to `value`; shows the final number straight away for reduced-motion users
export default function CountUp({ value, duration = 0.8 }) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce) {
      setDisplay(value);
      return undefined;
    }
    const controls = animate(0, value, {
      duration,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [value, duration, reduce]);

  return <>{display}</>;
}
