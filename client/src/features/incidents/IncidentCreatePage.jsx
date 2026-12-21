import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { FormField, errorMap } from '../../components/FormField.jsx';
import { ErrorState, Loading, Notice } from '../../components/Feedback.jsx';
import { api, errorMessage, toQuery } from '../../services/api.js';
import { canWriteIncidents } from '../../lib/format.js';
import { SEVERITIES, SEVERITY_DESCRIPTIONS } from '../../lib/constants.js';

export default function IncidentCreatePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    severity: 'SEV3',
    serviceId: '',
    assigneeId: '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadOptions() {
      try {
        const [servicePayload, engineerPayload] = await Promise.all([
          api.get(`/services${toQuery({ limit: 100 })}`),
          api.get('/users/assignable'),
        ]);
        if (cancelled) return;
        setServices(servicePayload.data.items);
        setEngineers(engineerPayload.data.items);
        setForm((current) => ({
          ...current,
          serviceId: current.serviceId || servicePayload.data.items[0]?.id || '',
        }));
      } catch (loadErrorValue) {
        if (!cancelled) setLoadError(errorMessage(loadErrorValue));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadOptions();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!canWriteIncidents(user)) {
    return (
      <div className="error-state" role="alert">
        <h2>Viewers cannot create incidents</h2>
        <p>Ask an Admin to change your role to Engineer.</p>
        <Link to="/incidents">Back to incidents</Link>
      </div>
    );
  }

  if (loading) return <Loading label="Loading services…" />;
  if (loadError) return <ErrorState message={loadError} />;

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      const payload = await api.post('/incidents', {
        title: form.title,
        description: form.description,
        severity: form.severity,
        serviceId: form.serviceId,
        assigneeId: form.assigneeId || null,
      });
      navigate(`/incidents/${payload.data.incident.id}`);
    } catch (submitError) {
      setError(errorMessage(submitError));
      setFieldErrors(errorMap(submitError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>New incident</h1>
          <p className="muted">New incidents start in the Open state with version 1.</p>
        </div>
        <Link to="/incidents" className="button button-secondary">
          Cancel
        </Link>
      </div>

      {services.length === 0 ? (
        <Notice tone="warning">
          No services exist yet. An Admin must create a service before an incident can be recorded.
        </Notice>
      ) : null}
      {error ? <Notice tone="error">{error}</Notice> : null}

      <form className="panel form-panel" onSubmit={handleSubmit} noValidate>
        <FormField id="create-title" label="Title" hint="5 to 160 characters." error={fieldErrors.title} required>
          {(props) => (
            <input
              {...props}
              type="text"
              value={form.title}
              onChange={update('title')}
              minLength={5}
              maxLength={160}
              required
            />
          )}
        </FormField>
        <FormField id="create-description" label="Description" error={fieldErrors.description} required>
          {(props) => (
            <textarea
              {...props}
              rows={5}
              value={form.description}
              onChange={update('description')}
              maxLength={10000}
              required
            />
          )}
        </FormField>
        <div className="form-grid">
          <FormField id="create-severity" label="Severity" error={fieldErrors.severity} required>
            {(props) => (
              <select {...props} value={form.severity} onChange={update('severity')}>
                {SEVERITIES.map((severity) => (
                  <option key={severity} value={severity}>
                    {SEVERITY_DESCRIPTIONS[severity]}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField id="create-service" label="Service" error={fieldErrors.serviceId} required>
            {(props) => (
              <select {...props} value={form.serviceId} onChange={update('serviceId')} required>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} ({service.environment})
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField
            id="create-assignee"
            label="Assignee"
            hint="Optional. Only users with the Engineer role can be assigned."
            error={fieldErrors.assigneeId}
          >
            {(props) => (
              <select {...props} value={form.assigneeId} onChange={update('assigneeId')}>
                <option value="">Unassigned</option>
                {engineers.map((engineer) => (
                  <option key={engineer.id} value={engineer.id}>
                    {engineer.name}
                  </option>
                ))}
              </select>
            )}
          </FormField>
        </div>
        <div className="form-actions">
          <button type="submit" className="button button-primary" disabled={submitting || services.length === 0}>
            {submitting ? 'Creating…' : 'Create incident'}
          </button>
        </div>
      </form>
    </div>
  );
}
