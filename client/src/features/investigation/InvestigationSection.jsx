import { useEffect, useState } from 'react';
import { FormField } from '../../components/FormField.jsx';
import { Notice } from '../../components/Feedback.jsx';
import { ApiError, api, errorMessage } from '../../services/api.js';
import { formatDateTime } from '../../lib/format.js';
import {
  ACTION_STATUSES,
  ACTION_TYPES,
  ROOT_CAUSE_CATEGORIES,
} from '../../lib/constants.js';

export default function InvestigationSection({ incident, canWrite, engineers, onChanged, onError }) {
  const [symptomsText, setSymptomsText] = useState((incident.symptoms ?? []).join('\n'));
  const [impact, setImpact] = useState(incident.impact ?? '');
  const [timelineBody, setTimelineBody] = useState('');
  const [suspectedDescription, setSuspectedDescription] = useState('');
  const [causeForm, setCauseForm] = useState({
    description: '',
    category: ROOT_CAUSE_CATEGORIES[0],
    resolutionSummary: incident.resolutionSummary ?? '',
  });
  const [actionForm, setActionForm] = useState({ description: '', type: 'Corrective', ownerId: '' });
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setSymptomsText((incident.symptoms ?? []).join('\n'));
    setImpact(incident.impact ?? '');
    setCauseForm((current) => ({
      ...current,
      resolutionSummary: incident.resolutionSummary ?? current.resolutionSummary,
    }));
  }, [incident.id, incident.version, incident.symptoms, incident.impact, incident.resolutionSummary]);

  async function run(key, request, message) {
    setBusy(key);
    setError('');
    try {
      const payload = await request();
      await onChanged(payload.data.incident, message);
      return true;
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 409) {
        onError(requestError);
      } else {
        setError(errorMessage(requestError));
      }
      return false;
    } finally {
      setBusy('');
    }
  }

  async function saveSymptoms(event) {
    event.preventDefault();
    const symptoms = symptomsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    await run(
      'symptoms',
      () =>
        api.patch(`/incidents/${incident.id}/investigation`, {
          symptoms,
          impact,
          expectedVersion: incident.version,
        }),
      'Symptoms and impact updated.',
    );
  }

  async function addTimeline(event) {
    event.preventDefault();
    const body = timelineBody.trim();
    if (!body) return;
    const ok = await run(
      'timeline',
      () =>
        api.post(`/incidents/${incident.id}/timeline`, {
          body,
          expectedVersion: incident.version,
        }),
      'Timeline note appended.',
    );
    if (ok) setTimelineBody('');
  }

  async function addSuspectedCause(event) {
    event.preventDefault();
    const description = suspectedDescription.trim();
    if (!description) return;
    const ok = await run(
      'suspected',
      () =>
        api.post(`/incidents/${incident.id}/suspected-causes`, {
          description,
          expectedVersion: incident.version,
        }),
      'Suspected root cause added.',
    );
    if (ok) setSuspectedDescription('');
  }

  async function confirmCause(event) {
    event.preventDefault();
    const ok = await run(
      'cause',
      () =>
        api.put(`/incidents/${incident.id}/confirmed-cause`, {
          description: causeForm.description,
          category: causeForm.category,
          resolutionSummary: causeForm.resolutionSummary,
          expectedVersion: incident.version,
        }),
      'Confirmed root cause and resolution summary saved.',
    );
    if (ok) setCauseForm({ description: '', category: ROOT_CAUSE_CATEGORIES[0], resolutionSummary: '' });
  }

  async function addAction(event) {
    event.preventDefault();
    const ok = await run(
      'action-add',
      () =>
        api.post(`/incidents/${incident.id}/actions`, {
          description: actionForm.description,
          type: actionForm.type,
          ownerId: actionForm.ownerId || null,
          expectedVersion: incident.version,
        }),
      'Action item added.',
    );
    if (ok) setActionForm({ description: '', type: 'Corrective', ownerId: '' });
  }

  async function updateActionStatus(actionId, status) {
    await run(
      `action-${actionId}`,
      () =>
        api.patch(`/incidents/${incident.id}/actions/${actionId}`, {
          status,
          expectedVersion: incident.version,
        }),
      'Action status updated.',
    );
  }

  return (
    <section className="panel" aria-labelledby="investigation-heading">
      <h2 id="investigation-heading">Investigation</h2>
      {error ? <Notice tone="error">{error}</Notice> : null}

      <div className="subsection">
        <h3>Symptoms and impact</h3>
        {canWrite ? (
          <form onSubmit={saveSymptoms} noValidate>
            <FormField
              id="symptoms-input"
              label="Symptoms"
              hint="One symptom per line. At most 30 symptoms, each up to 2000 characters."
            >
              {(props) => (
                <textarea
                  {...props}
                  rows={3}
                  value={symptomsText}
                  onChange={(event) => setSymptomsText(event.target.value)}
                />
              )}
            </FormField>
            <FormField id="impact-input" label="Impact" hint="Up to 5000 characters.">
              {(props) => (
                <textarea
                  {...props}
                  rows={3}
                  value={impact}
                  onChange={(event) => setImpact(event.target.value)}
                  maxLength={5000}
                />
              )}
            </FormField>
            <button type="submit" className="button button-primary" disabled={busy === 'symptoms'}>
              {busy === 'symptoms' ? 'Saving…' : 'Save symptoms and impact'}
            </button>
          </form>
        ) : (
          <div>
            <h4>Symptoms</h4>
            {incident.symptoms.length === 0 ? (
              <p className="muted">No symptoms recorded.</p>
            ) : (
              <ul>
                {incident.symptoms.map((symptom) => (
                  <li key={symptom}>{symptom}</li>
                ))}
              </ul>
            )}
            <h4>Impact</h4>
            <p className="pre-line">{incident.impact || 'No impact recorded.'}</p>
          </div>
        )}
      </div>

      <div className="subsection">
        <h3>Timeline</h3>
        <p className="muted">Append-only investigation notes with author and time.</p>
        {incident.timeline.length === 0 ? (
          <p className="muted">No timeline entries yet.</p>
        ) : (
          <ol className="timeline">
            {incident.timeline.map((entry) => (
              <li key={entry.id}>
                <p className="pre-line">{entry.body}</p>
                <p className="meta">
                  {entry.author?.name ?? 'Unknown author'} · {formatDateTime(entry.createdAt)}
                </p>
              </li>
            ))}
          </ol>
        )}
        {canWrite ? (
          <form onSubmit={addTimeline} className="inline-form" noValidate>
            <FormField id="timeline-input" label="Add timeline note">
              {(props) => (
                <textarea
                  {...props}
                  rows={2}
                  value={timelineBody}
                  onChange={(event) => setTimelineBody(event.target.value)}
                  maxLength={5000}
                  placeholder="What did you check or decide?"
                />
              )}
            </FormField>
            <button
              type="submit"
              className="button button-secondary"
              disabled={busy === 'timeline' || timelineBody.trim() === ''}
            >
              {busy === 'timeline' ? 'Adding…' : 'Append note'}
            </button>
          </form>
        ) : null}
      </div>

      <div className="subsection">
        <h3>Suspected root causes</h3>
        {incident.suspectedRootCauses.length === 0 ? (
          <p className="muted">No suspected root causes recorded.</p>
        ) : (
          <ul>
            {incident.suspectedRootCauses.map((cause) => (
              <li key={cause.id}>
                {cause.description}{' '}
                <span className="meta">
                  ({cause.createdBy?.name ?? 'Unknown'} · {formatDateTime(cause.createdAt)})
                </span>
              </li>
            ))}
          </ul>
        )}
        {canWrite ? (
          <form onSubmit={addSuspectedCause} className="inline-form" noValidate>
            <FormField id="suspected-input" label="Add suspected root cause">
              {(props) => (
                <input
                  {...props}
                  type="text"
                  value={suspectedDescription}
                  onChange={(event) => setSuspectedDescription(event.target.value)}
                  maxLength={2000}
                />
              )}
            </FormField>
            <button
              type="submit"
              className="button button-secondary"
              disabled={busy === 'suspected' || suspectedDescription.trim() === ''}
            >
              {busy === 'suspected' ? 'Adding…' : 'Add suspected cause'}
            </button>
          </form>
        ) : null}
      </div>

      <div className="subsection">
        <h3>Confirmed root cause and resolution summary</h3>
        {incident.confirmedRootCause ? (
          <div className="confirmed-box">
            <p>
              <strong>Confirmed cause:</strong> {incident.confirmedRootCause.description}
            </p>
            <p>
              <strong>Category:</strong> {incident.confirmedRootCause.category}
            </p>
            <p className="meta">
              Confirmed by {incident.confirmedRootCause.confirmedBy?.name ?? 'Unknown'} on{' '}
              {formatDateTime(incident.confirmedRootCause.confirmedAt)}
            </p>
            <p>
              <strong>Resolution summary:</strong> {incident.resolutionSummary || '—'}
            </p>
            <p className="muted">
              A second confirmed root cause is rejected. Reopen the incident to investigate further.
            </p>
          </div>
        ) : canWrite ? (
          <form onSubmit={confirmCause} noValidate>
            <p className="muted">
              Set the single confirmed root cause and resolution summary. Both are required before the
              incident can move to Resolved.
            </p>
            <FormField id="cause-description" label="Confirmed root cause description" required>
              {(props) => (
                <input
                  {...props}
                  type="text"
                  value={causeForm.description}
                  onChange={(event) =>
                    setCauseForm((current) => ({ ...current, description: event.target.value }))
                  }
                  maxLength={2000}
                  required
                />
              )}
            </FormField>
            <FormField id="cause-category" label="Root-cause category" required>
              {(props) => (
                <select
                  {...props}
                  value={causeForm.category}
                  onChange={(event) =>
                    setCauseForm((current) => ({ ...current, category: event.target.value }))
                  }
                >
                  {ROOT_CAUSE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
            <FormField id="cause-summary" label="Resolution summary" required>
              {(props) => (
                <textarea
                  {...props}
                  rows={3}
                  value={causeForm.resolutionSummary}
                  onChange={(event) =>
                    setCauseForm((current) => ({ ...current, resolutionSummary: event.target.value }))
                  }
                  maxLength={5000}
                  required
                />
              )}
            </FormField>
            <button type="submit" className="button button-primary" disabled={busy === 'cause'}>
              {busy === 'cause' ? 'Saving…' : 'Confirm root cause'}
            </button>
          </form>
        ) : (
          <p className="muted">No confirmed root cause yet. Resolution requires one.</p>
        )}
      </div>

      <div className="subsection">
        <h3>Corrective and preventive actions</h3>
        {incident.actions.length === 0 ? (
          <p className="muted">No action items recorded.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Action</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {incident.actions.map((action) => (
                  <tr key={action.id}>
                    <td>
                      <span className="badge badge-neutral">{action.type}</span>
                    </td>
                    <td>{action.description}</td>
                    <td>{action.owner?.name ?? 'Unassigned'}</td>
                    <td>
                      {canWrite ? (
                        <select
                          aria-label={`Status for action: ${action.description}`}
                          value={action.status}
                          disabled={busy === `action-${action.id}`}
                          onChange={(event) => updateActionStatus(action.id, event.target.value)}
                        >
                          {ACTION_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      ) : (
                        action.status
                      )}
                    </td>
                    <td>{formatDateTime(action.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {canWrite ? (
          <form onSubmit={addAction} className="inline-form" noValidate>
            <FormField id="action-description" label="New action item">
              {(props) => (
                <input
                  {...props}
                  type="text"
                  value={actionForm.description}
                  onChange={(event) =>
                    setActionForm((current) => ({ ...current, description: event.target.value }))
                  }
                  maxLength={2000}
                />
              )}
            </FormField>
            <FormField id="action-type" label="Type">
              {(props) => (
                <select
                  {...props}
                  value={actionForm.type}
                  onChange={(event) =>
                    setActionForm((current) => ({ ...current, type: event.target.value }))
                  }
                >
                  {ACTION_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
            <FormField id="action-owner" label="Owner (optional)">
              {(props) => (
                <select
                  {...props}
                  value={actionForm.ownerId}
                  onChange={(event) =>
                    setActionForm((current) => ({ ...current, ownerId: event.target.value }))
                  }
                >
                  <option value="">Unassigned</option>
                  {engineers.map((engineer) => (
                    <option key={engineer.id} value={engineer.id}>
                      {engineer.name}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
            <button
              type="submit"
              className="button button-secondary"
              disabled={busy === 'action-add' || actionForm.description.trim() === ''}
            >
              {busy === 'action-add' ? 'Adding…' : 'Add action'}
            </button>
          </form>
        ) : null}
      </div>
    </section>
  );
}
