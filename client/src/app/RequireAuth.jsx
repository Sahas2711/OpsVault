import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loading } from '../components/Feedback.jsx';
import { useAuth } from './AuthContext.jsx';

export function RequireAuth() {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <Loading label="Checking your session…" />;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}

export function RequireRole({ roles, children }) {
  const { user } = useAuth();
  if (!roles.includes(user?.role)) {
    return (
      <div className="error-state" role="alert">
        <h2>You do not have permission to open this page</h2>
        <p>This page is available to {roles.join(' and ')} users only.</p>
      </div>
    );
  }
  return children;
}
