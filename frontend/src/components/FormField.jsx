import { motion } from 'framer-motion';
import { fadeUp } from '../utils/motion';

// Labelled input (or select, via `as`) with Bootstrap validation feedback.
// Inside a staggered parent (registration form) it fades up in turn; elsewhere it is static.
export default function FormField({ label, name, value, onChange, error, as = 'input', children, className = 'col-12', ...rest }) {
  const Tag = as;
  const cls = `${as === 'select' ? 'form-select' : 'form-control'} ${error ? 'is-invalid' : ''}`;
  return (
    <motion.div className={className} variants={fadeUp}>
      <label htmlFor={name} className="form-label">{label}</label>
      <Tag id={name} name={name} className={cls} value={value} onChange={(e) => onChange(name, e.target.value)} {...rest}>
        {children}
      </Tag>
      {error && <div className="invalid-feedback">{error}</div>}
    </motion.div>
  );
}
