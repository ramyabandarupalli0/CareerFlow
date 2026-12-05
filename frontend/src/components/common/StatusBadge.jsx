export default function StatusBadge({ tone = 'neutral', label, showDot = true }) {
  return (
    <span className={`cf-badge cf-badge-${tone}`}>
      {showDot && <span className="status-dot" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}
