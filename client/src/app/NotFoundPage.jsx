import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="empty-state">
      <h1>Page not found</h1>
      <p className="muted">The page you requested does not exist.</p>
      <Link to="/dashboard" className="button button-primary">
        Go to dashboard
      </Link>
    </div>
  );
}
