import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="page-section">
      <div className="container">
        <div className="empty-state-card">
          <h1 className="page-title" style={{ marginBottom: 4 }}>
            404 — Page Not Found
          </h1>
          <p className="page-subtitle">
            The page you requested does not exist or may have been moved.
          </p>
          <Link to="/" className="btn btn-primary">
            Return to Homepage
          </Link>
        </div>
      </div>
    </section>
  );
}
