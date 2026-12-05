import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="cf-card" style={{ maxWidth: '540px', margin: '40px auto' }}>
      <div className="table-heading">404 — Route Not Found</div>
      <h2 className="page-title" style={{ marginTop: '8px' }}>
        Page not found
      </h2>
      <p className="body-text" style={{ margin: '10px 0 20px' }}>
        The requested CareerFlow route does not exist or has not been configured.
      </p>
      <Link to="/" className="cf-btn cf-btn-primary">
        Back to Dashboard
      </Link>
    </div>
  );
}
