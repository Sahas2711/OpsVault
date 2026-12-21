import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { FormField, errorMap } from '../../components/FormField.jsx';
import { Notice } from '../../components/Feedback.jsx';
import { ApiError, errorMessage } from '../../services/api.js';

export default function RegisterPage() {
  const { user, status, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (status === 'authenticated' && user) {
    return <Navigate to="/" replace />;
  }

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      await register(form);
      navigate('/login', { replace: true, state: { registered: true, email: form.email } });
    } catch (submitError) {
      setError(errorMessage(submitError));
      if (submitError instanceof ApiError) setFieldErrors(errorMap(submitError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create an account</h1>
        <p className="muted">New accounts receive the read-only Viewer role. An Admin can promote you.</p>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <form onSubmit={handleSubmit} noValidate>
          <FormField id="register-name" label="Name" error={fieldErrors.name} required>
            {(props) => (
              <input
                {...props}
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={update('name')}
                required
              />
            )}
          </FormField>
          <FormField id="register-email" label="Email" error={fieldErrors.email} required>
            {(props) => (
              <input
                {...props}
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={update('email')}
                required
              />
            )}
          </FormField>
          <FormField
            id="register-password"
            label="Password"
            hint="At least 12 characters."
            error={fieldErrors.password}
            required
          >
            {(props) => (
              <input
                {...props}
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={update('password')}
                minLength={12}
                required
              />
            )}
          </FormField>
          <button type="submit" className="button button-primary button-block" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="auth-switch">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
