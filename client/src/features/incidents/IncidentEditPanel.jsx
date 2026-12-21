import { useCallback, useEffect, useState } from 'react';
import { FormField, errorMap } from '../../components/FormField.jsx';
import { Notice } from '../../components/Feedback.jsx';
import { ApiError, api } from '../../services/api.js';
import { SEVERITIES, SEVERITY_DESCRIPTIONS } from '../../lib/constants.js';

export default function IncidentEditPanel({ incident, engineers, onChanged, onError }) {
  const [form, setForm] = useState({
    title: incident.title,
    description: incident.description,
    severity: incident.severity,
    assigneeId: incident.assigneeId ?? '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reset = useCallback(() => {
    setForm({
      title: incident.title,
      description: incident.description,
      severity: incident.severity,
      assigneeId: incident.assigneeId ?? '',
    });
    setFieldErrors({});
    setError('');
  }, [incident]);

  useEffect(() => {
    reset();
  }, [reset]);

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      const payload = await api.patch(`/incidents/${incident.id}`, {
        expectedVersion: incident.version,
        title: form.title,
        description: form.description,
        severity: form.severity,
        assigneeId: form.assigneeId || null,
      });
      await onChanged(payload.data.incident, 'Incident details updated.');
    } catch (submitError) {
      if (submitError instanceof ApiError && submitError.status === 409) {
        onError(submitError);
      } else {
        setError(submitError.message);
        setFieldErrors(errorMap(submitError));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel" aria-labelledby="edit-incident-heading">
      <h2 id="edit-incident-heading">Edit incident</h2>
      {error ? <Notice tone="error">{error}</Notice> : null}
      <form onSubmit={handleSubmit} noValidate>
        <FormField id="edit-title" label="Title" error={fieldErrors.title}>
          {(props) => (
            <input {...props} type="text" value={form.title} onChange={update('title')} minLength={5} maxLength={160} />
          )}
        </FormField>
        <FormField id="edit-description" label="Description" error={fieldErrors.description}>
          {(props) => (
            <textarea
              {...props}
              rows={4}
              value={form.description}
              onChange={update('description')}
              maxLength={10000}
            />
          )}
        </FormField>
        <div className="form-grid">
          <FormField id="edit-severity" label="Severity" error={fieldErrors.severity}>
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
          <FormField id="edit-assignee" label="Assignee" error={fieldErrors.assigneeId}>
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
          <button type="submit" className="button button-primary" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save changes'}
          </button>
          <button type="button" className="button button-secondary" onClick={reset} disabled={submitting}>
            Reset
          </button>
        </div>
      </form>
    </section>
  );
}
