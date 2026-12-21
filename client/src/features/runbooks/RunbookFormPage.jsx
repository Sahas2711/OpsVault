import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { FormField, errorMap } from '../../components/FormField.jsx';
import { ErrorState, Loading, Notice } from '../../components/Feedback.jsx';
import { api, errorMessage, toQuery } from '../../services/api.js';
import { canWriteIncidents } from '../../lib/format.js';
import { RUNBOOK_CATEGORIES } from '../../lib/constants.js';

const EMPTY_FORM = {
  title: '',
  category: RUNBOOK_CATEGORIES[0],
  instructions: '',
  serviceIds: [],
  incidentIds: [],
};

function toggleId(list, id) {
  return list.includes(id) ? list.filter((value) => value !== id) : [...list, id];
}

export default function RunbookFormPage({ mode }) {
  const { runbookId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const canWrite = canWriteIncidents(user);

  const [form, setForm] = useState(EMPTY_FORM);
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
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
        const [servicePayload, incidentPayload] = await Promise.all([
          api.get(`/services${toQuery({ limit: 100 })}`),
          api.get(`/incidents${toQuery({ limit: 100 })}`),
        ]);
        let nextForm = { ...EMPTY_FORM };
        if (mode === 'edit') {
          const payload = await api.get(`/runbooks/${runbookId}`);
          const runbook = payload.data.runbook;
          nextForm = {
            title: runbook.title,
            category: runbook.category,
            instructions: runbook.instructions,
            serviceIds: runbook.serviceIds.map((item) => item.id),
            incidentIds: runbook.incidentIds.map((item) => item.id),
          };
        }
        if (cancelled) return;
        setServices(servicePayload.data.items);
        setIncidents(incidentPayload.data.items);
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
  }, [mode, runbookId]);

  if (!canWrite) {
    return (
      <div className="error-state" role="alert">
        <h2>Viewers cannot create or edit runbooks</h2>
        <p>Ask an Admin to change your role to Engineer.</p>
        <Link to="/runbooks">Back to runbooks</Link>
      </div>
    );
  }

  if (loading) return <Loading label="Loading form…" />;
  if (loadError) return <ErrorState message={loadError} />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      if (mode === 'edit') {
        const payload = await api.patch(`/runbooks/${runbookId}`, form);
        navigate(`/runbooks/${payload.data.runbook.id}`);
      } else {
        const payload = await api.post('/runbooks', form);
        navigate(`/runbooks/${payload.data.runbook.id}`);
      }
    } catch (requestError) {
      setError(errorMessage(requestError));
      setFieldErrors(errorMap(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{mode === 'edit' ? 'Edit runbook' : 'New runbook'}</h1>
          <p className="muted">
            Linked services and incidents are validated before saving. At most 20 links per type.
          </p>
        </div>
        <Link
          to={mode === 'edit' ? `/runbooks/${runbookId}` : '/runbooks'}
          className="button button-secondary"
        >
          Cancel
        </Link>
      </div>

      {error ? <Notice tone="error">{error}</Notice> : null}

      <form className="panel form-panel" onSubmit={handleSubmit} noValidate>
        <FormField id="runbook-title" label="Title" hint="3 to 160 characters." error={fieldErrors.title} required>
          {(props) => (
            <input
              {...props}
              type="text"
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              minLength={3}
              maxLength={160}
              required
            />
          )}
        </FormField>
        <FormField id="runbook-category" label="Category" error={fieldErrors.category} required>
          {(props) => (
            <select
              {...props}
              value={form.category}
              onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
            >
              {RUNBOOK_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField
          id="runbook-instructions"
          label="Instructions"
          hint="Up to 20000 characters. Plain text steps are sufficient."
          error={fieldErrors.instructions}
          required
        >
          {(props) => (
            <textarea
              {...props}
              rows={10}
              value={form.instructions}
              onChange={(event) =>
                setForm((current) => ({ ...current, instructions: event.target.value }))
              }
              maxLength={20000}
              required
            />
          )}
        </FormField>

        <fieldset className="checkbox-fieldset">
          <legend>Linked services (optional)</legend>
          {services.length === 0 ? (
            <p className="muted">No services available.</p>
          ) : (
            <div className="checkbox-grid">
              {services.map((service) => (
                <label key={service.id} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={form.serviceIds.includes(service.id)}
                    onChange={() =>
                      setForm((current) => ({
                        ...current,
                        serviceIds: toggleId(current.serviceIds, service.id),
                      }))
                    }
                  />
                  {service.name} <span className="muted">({service.environment})</span>
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <fieldset className="checkbox-fieldset">
          <legend>Linked incidents (optional)</legend>
          {incidents.length === 0 ? (
            <p className="muted">No incidents available.</p>
          ) : (
            <div className="checkbox-grid">
              {incidents.map((incident) => (
                <label key={incident.id} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={form.incidentIds.includes(incident.id)}
                    onChange={() =>
                      setForm((current) => ({
                        ...current,
                        incidentIds: toggleId(current.incidentIds, incident.id),
                      }))
                    }
                  />
                  {incident.title} <span className="muted">({incident.status})</span>
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <div className="form-actions">
          <button type="submit" className="button button-primary" disabled={submitting}>
            {submitting ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Create runbook'}
          </button>
        </div>
      </form>
    </div>
  );
}
