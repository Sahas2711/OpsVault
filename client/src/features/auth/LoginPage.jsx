import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { FormField } from '../../components/FormField.jsx';
import { Notice } from '../../components/Feedback.jsx';
import { errorMessage } from '../../services/api.js';

export default function LoginPage() {
  const { user, status, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (status === 'authenticated' && user) {
    const target = location.state?.from || '/';
    return <Navigate to={target} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      const target = location.state?.from || '/';
      navigate(target, { replace: true });
    } catch (submitError) {
      setError(errorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Sign in to OpsVault</h1>
        <p className="muted">Use your account email and password.</p>
        {location.state?.registered ? (
          <Notice tone="success">Registration complete. Sign in with your new account.</Notice>
        ) : null}
        {error ? <Notice tone="error">{error}</Notice> : null}
        <form onSubmit={handleSubmit} noValidate>
          <FormField id="login-email" label="Email" required>
            {(props) => (
              <input
                {...props}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            )}
          </FormField>
          <FormField id="login-password" label="Password" required>
            {(props) => (
              <input
                {...props}
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            )}
          </FormField>
          <button type="submit" className="button button-primary button-block" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="auth-switch">
          Need an account? <Link to="/register">Register as a Viewer</Link>
        </p>
      </div>
    </div>
  );
}
