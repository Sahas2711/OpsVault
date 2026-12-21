import { useEffect, useState } from 'react';
import { FormField } from '../../components/FormField.jsx';
import { Notice } from '../../components/Feedback.jsx';
import { api, errorMessage } from '../../services/api.js';
import { formatDateTime } from '../../lib/format.js';
import { ACTION_STATUSES } from '../../lib/constants.js';

const FIELDS = [
  { name: 'summary', label: 'Summary', max: 10000 },
  { name: 'rootCause', label: 'Root cause', max: 5000 },
  { name: 'impactAssessment', label: 'Impact assessment', max: 5000 },
  { name: 'resolutionDetails', label: 'Resolution details', max: 5000 },
  { name: 'lessonsLearned', label: 'Lessons learned', max: 5000 },
];

const EMPTY_FORM = {
  summary: '',
  rootCause: '',
  impactAssessment: '',
  resolutionDetails: '',
  lessonsLearned: '',
};

function formFromReview(review) {
  if (!review) return { ...EMPTY_FORM };
  return {
    summary: review.summary,
    rootCause: review.rootCause,
    impactAssessment: review.impactAssessment,
    resolutionDetails: review.resolutionDetails,
    lessonsLearned: review.lessonsLearned,
  };
}

export default function ReviewPanel({ incident, review, canWrite, engineers, onReviewChange }) {
  const [form, setForm] = useState(formFromReview(review));
  const [editing, setEditing] = useState(false);
  const [actionForm, setActionForm] = useState({ description: '', ownerId: '' });
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setForm(formFromReview(review));
  }, [review]);

  const reviewable = incident.status === 'Resolved' || incident.status === 'Closed';

  function updateField(name) {
    return (event) => setForm((current) => ({ ...current, [name]: event.target.value }));
  }

  async function handleCreate(event) {
    event.preventDefault();
    setBusy('create');
    setError('');
    setSuccess('');
    try {
      const payload = await api.post(`/incidents/${incident.id}/review`, form);
      onReviewChange(payload.data.review);
      setSuccess('Post-incident review created.');
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy('');
    }
  }

  async function handleUpdate(event) {
    event.preventDefault();
    setBusy('update');
    setError('');
    setSuccess('');
    try {
      const payload = await api.patch(`/reviews/${review.id}`, form);
      onReviewChange(payload.data.review);
      setEditing(false);
      setSuccess('Post-incident review updated.');
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy('');
    }
  }

  async function addAction(event) {
    event.preventDefault();
    setBusy('action-add');
    setError('');
    setSuccess('');
    try {
      const payload = await api.post(`/reviews/${review.id}/actions`, {
        description: actionForm.description,
        ownerId: actionForm.ownerId || null,
      });
      onReviewChange(payload.data.review);
      setActionForm({ description: '', ownerId: '' });
      setSuccess('Follow-up action added.');
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy('');
    }
  }

  async function updateActionStatus(actionId, status) {
    setBusy(`action-${actionId}`);
    setError('');
    setSuccess('');
    try {
      const payload = await api.patch(`/reviews/${review.id}/actions/${actionId}`, { status });
      onReviewChange(payload.data.review);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy('');
    }
  }

  function renderFields(prefix, disabled) {
    return FIELDS.map((field) => (
      <FormField
        key={field.name}
        id={`${prefix}-${field.name}`}
        label={field.label}
        required
      >
        {(props) => (
          <textarea
            {...props}
            rows={field.name === 'summary' ? 4 : 2}
            value={form[field.name]}
            onChange={updateField(field.name)}
            maxLength={field.max}
            disabled={disabled}
            required
          />
        )}
      </FormField>
    ));
  }

  return (
    <section className="panel" aria-labelledby="review-heading">
      <h2 id="review-heading">Post-incident review</h2>
      {error ? <Notice tone="error">{error}</Notice> : null}
      {success ? <Notice tone="success">{success}</Notice> : null}

      {!review && !reviewable ? (
        <p className="muted">
          A post-incident review can be created after the incident is Resolved or Closed. Current
          status: {incident.status}.
        </p>
      ) : null}

      {!review && reviewable ? (
        canWrite ? (
          <form onSubmit={handleCreate} noValidate>
            <p className="muted">One review is allowed per incident. All fields are required.</p>
            {renderFields('review-create', busy === 'create')}
            <button type="submit" className="button button-primary" disabled={busy === 'create'}>
              {busy === 'create' ? 'Creating…' : 'Create review'}
            </button>
          </form>
        ) : (
          <p className="muted">No post-incident review has been created yet.</p>
        )
      ) : null}

      {review ? (
        <div>
          {editing ? (
            <form onSubmit={handleUpdate} noValidate>
              {renderFields('review-edit', busy === 'update')}
              <div className="form-actions">
                <button type="submit" className="button button-primary" disabled={busy === 'update'}>
                  {busy === 'update' ? 'Saving…' : 'Save review'}
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => {
                    setEditing(false);
                    setForm(formFromReview(review));
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <dl className="review-grid">
                {FIELDS.map((field) => (
                  <div key={field.name}>
                    <dt>{field.label}</dt>
                    <dd className="pre-line">{review[field.name]}</dd>
                  </div>
                ))}
              </dl>
              <p className="meta">
                Created by {review.createdBy?.name ?? 'Unknown'} · updated{' '}
                {formatDateTime(review.updatedAt)}
              </p>
              {canWrite ? (
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => {
                    setForm(formFromReview(review));
                    setEditing(true);
                  }}
                >
                  Edit review
                </button>
              ) : null}
            </>
          )}

          <div className="subsection">
            <h3>Follow-up actions</h3>
            {review.actions.length === 0 ? (
              <p className="muted">No follow-up actions recorded.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Action</th>
                      <th>Owner</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {review.actions.map((action) => (
                      <tr key={action.id}>
                        <td>{action.description}</td>
                        <td>{action.owner?.name ?? 'Unassigned'}</td>
                        <td>
                          {canWrite ? (
                            <select
                              aria-label={`Status for follow-up action: ${action.description}`}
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {canWrite ? (
              <form onSubmit={addAction} className="inline-form" noValidate>
                <FormField id="review-action-description" label="New follow-up action">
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
                <FormField id="review-action-owner" label="Owner (optional)">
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
                  {busy === 'action-add' ? 'Adding…' : 'Add follow-up action'}
                </button>
              </form>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
