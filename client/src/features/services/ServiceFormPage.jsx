import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { FormField, errorMap } from '../../components/FormField.jsx';
import { ErrorState, Loading, Notice } from '../../components/Feedback.jsx';
import { api, errorMessage, toQuery } from '../../services/api.js';
import { canManageServices } from '../../lib/format.js';
import { CRITICALITIES, ENVIRONMENTS, HEALTH_SOURCES, HEALTH_STATUSES } from '../../lib/constants.js';

const EMPTY_FORM = {
  name: '',
  description: '',
  environment: 'Production',
  ownerUserId: '',
  criticality: 'Medium',
  healthStatus: 'Unknown',
  healthSource: 'Manual',
};

export default function ServiceFormPage({ mode }) {
  const { serviceId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const canWrite = canManageServices(user);

  const [form, setForm] = useState(EMPTY_FORM);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError('');
      try {
        const usersPayload = await api.get(`/users${toQuery({ limit: 100 })}`);
        let nextForm = { ...EMPTY_FORM };
        let ownerList = usersPayload.data.items;
        if (mode === 'edit') {
          const payload = await api.get(`/services/${serviceId}`);
          const service = payload.data.service;
          nextForm = {
            name: service.name,
            description: service.description ?? '',
            environment: service.environment,
            ownerUserId: service.ownerUserId,
            criticality: service.criticality,
            healthStatus: service.healthStatus,
            healthSource: service.healthSource,
          };
          if (service.owner && !ownerList.some((item) => item.id === service.ownerUserId)) {
            ownerList = [...ownerList, { id: service.ownerUserId, name: service.owner.name ?? 'Current owner', role: service.owner.role ?? '' }];
          }
        }
        if (cancelled) return;
        setUsers(ownerList);
        setForm(nextForm);
      } catch (requestError) {
        if (!cancelled) setLoadError(errorMessage(requestError));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [mode, serviceId]);

  if (!canWrite) {
    return (
      <div className="error-state" role="alert">
        <h2>Service writes are restricted to Admins</h2>
        <p>The service write policy is Admin-only until open item OI-12 is resolved.</p>
        <Link to="/services">Back to services</Link>
      </div>
    );
  }

  if (loading) return <Loading label="Loading form…" />;
  if (loadError) return <ErrorState message={loadError} />;

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    const body = {
      name: form.name,
      description: form.description,
      environment: form.environment,
      ownerUserId: form.ownerUserId,
      criticality: form.criticality,
      healthStatus: form.healthStatus,
      healthSource: form.healthSource,
    };
    try {
      if (mode === 'edit') {
        const payload = await api.patch(`/services/${serviceId}`, body);
        navigate(`/services/${payload.data.service.id}`);
      } else {
        const payload = await api.post('/services', body);
        navigate(`/services/${payload.data.service.id}`);
      }
    } catch (requestError) {
      setError(errorMessage(requestError));
      setFieldErrors(errorMap(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  const title = mode === 'edit' ? 'Edit service' : 'New service';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{title}</h1>
          <p className="muted">
            Service names are unique after normalization (case and repeated whitespace are ignored).
          </p>
        </div>
        <Link to={mode === 'edit' ? `/services/${serviceId}` : '/services'} className="button button-secondary">
          Cancel
        </Link>
      </div>

      {error ? <Notice tone="error">{error}</Notice> : null}

      <form className="panel form-panel" onSubmit={handleSubmit} noValidate>
        <FormField id="service-name" label="Name" hint="2 to 120 characters." error={fieldErrors.name} required>
          {(props) => (
            <input
              {...props}
              type="text"
              value={form.name}
              onChange={update('name')}
              minLength={2}
              maxLength={120}
              required
            />
          )}
        </FormField>
        <FormField id="service-description" label="Description" error={fieldErrors.description}>
          {(props) => (
            <textarea
              {...props}
              rows={3}
              value={form.description}
              onChange={update('description')}
              maxLength={2000}
            />
          )}
        </FormField>
        <div className="form-grid">
          <FormField id="service-env" label="Environment" error={fieldErrors.environment} required>
            {(props) => (
              <select {...props} value={form.environment} onChange={update('environment')}>
                {ENVIRONMENTS.map((environment) => (
                  <option key={environment} value={environment}>
                    {environment}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField id="service-criticality" label="Criticality" error={fieldErrors.criticality} required>
            {(props) => (
              <select {...props} value={form.criticality} onChange={update('criticality')}>
                {CRITICALITIES.map((criticality) => (
                  <option key={criticality} value={criticality}>
                    {criticality}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField id="service-owner" label="Owner" error={fieldErrors.ownerUserId} required>
            {(props) => (
              <select {...props} value={form.ownerUserId} onChange={update('ownerUserId')} required>
                <option value="">Select an owner</option>
                {users.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                    {account.role ? ` (${account.role})` : ''}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField
            id="service-health-status"
            label="Recorded health status"
            error={fieldErrors.healthStatus}
          >
            {(props) => (
              <select {...props} value={form.healthStatus} onChange={update('healthStatus')}>
                {HEALTH_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField
            id="service-health-source"
            label="Health source"
            hint="Manual means entered by a person. Simulated is reserved for seed data."
            error={fieldErrors.healthSource}
          >
            {(props) => (
              <select {...props} value={form.healthSource} onChange={update('healthSource')}>
                {HEALTH_SOURCES.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
            )}
          </FormField>
        </div>
        <div className="form-actions">
          <button type="submit" className="button button-primary" disabled={submitting}>
            {submitting ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Create service'}
          </button>
        </div>
      </form>
    </div>
  );
}
