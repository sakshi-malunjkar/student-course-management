// Centered loading indicator; `small` renders just the inline spinner (for buttons)
export default function Spinner({ small = false, label = 'Loading...' }) {
  if (small) {
    return <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>;
  }
  return (
    <div className="d-flex justify-content-center align-items-center py-5">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">{label}</span>
      </div>
    </div>
  );
}
