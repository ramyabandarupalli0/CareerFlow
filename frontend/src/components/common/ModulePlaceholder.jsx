import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

export default function ModulePlaceholder({
  title,
  phaseLabel,
  description,
  plannedCapabilities = [],
  apiPrefix,
}) {
  return (
    <div className="cf-card placeholder-card">
      <div className="cf-card-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="page-title">{title}</h2>
          <p className="body-text" style={{ marginTop: '6px' }}>
            {description}
          </p>
        </div>
        <StatusBadge tone="neutral" label={phaseLabel} />
      </div>

      <div className="cf-card-elevated">
        <div className="card-heading" style={{ marginBottom: '12px' }}>
          Planned Module Capabilities
        </div>
        <ul className="placeholder-list">
          {plannedCapabilities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          paddingTop: '4px',
        }}
      >
        {apiPrefix ? (
          <span className="meta-text">
            Reserved API Namespace: <code className="mono-text">{apiPrefix}</code>
          </span>
        ) : (
          <span className="meta-text">Module route initialized in Phase 1 foundation.</span>
        )}
        <Link to="/" className="cf-btn cf-btn-secondary">
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
