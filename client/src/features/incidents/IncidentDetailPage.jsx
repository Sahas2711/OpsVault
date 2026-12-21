import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { ErrorState, Loading, Notice } from '../../components/Feedback.jsx';
import { SeverityBadge, SimulatedBadge, StatusBadge } from '../../components/Badge.jsx';
import IncidentEditPanel from './IncidentEditPanel.jsx';
import EventsPanel from './EventsPanel.jsx';
import InvestigationSection from '../investigation/InvestigationSection.jsx';
import SimilarIncidentsPanel from '../intelligence/SimilarIncidentsPanel.jsx';
import ReviewPanel from '../reviews/ReviewPanel.jsx';
import { ApiError, api, errorMessage } from '../../services/api.js';
import {
  allowedTransitionsFor,
  canWriteIncidents,
  formatDateTime,
  transitionLabel,
  transitionUnavailableReason,
} from '../../lib/format.js';

export default function IncidentDetailPage() {
  const { incidentId } = useParams();
  const { user } = useAuth();
  const canWrite = canWriteIncidents(user);

  const [incident, setIncident] = useState(null);
  const [events, setEvents] = useState([]);
  const [runbooks, setRunbooks] = useState([]);
  const [similar, setSimilar] = useState(null);
  const [review, setReview] = useState(null);
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');
  const [conflict, setConflict] = useState('');
  const [transitioning, setTransitioning] = useState('');

  const loadAuxiliary = useCallback(async () => {
    const [eventsPayload, similarPayload, reviewPayload] = await Promise.all([
      api.get(`/incidents/${incidentId}/events`),
      api.get(`/incidents/${incidentId}/similar`),
      api.get(`/incidents/${incidentId}/review`),
    ]);
    setEvents(eventsPayload.data.items);
    setSimilar(similarPayload.data);
    setReview(reviewPayload.data.review);
  }, [incidentId]);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    setActionError('');
    setConflict('');
    setSuccess('');
    try {
      const payload = await api.get(`/incidents/${incidentId}`);
      setIncident(payload.data.incident);
      setEvents(payload.data.events);
      setRunbooks(payload.data.runbooks);
      await loadAuxiliary();
    } catch (error) {
      setLoadError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [incidentId, loadAuxiliary]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api
      .get('/users/assignable')
      .then((payload) => setEngineers(payload.data.items))
      .catch(() => setEngineers([]));
  }, []);

  const handleChanged = useCallback(
    async (updated, message) => {
      setIncident(updated);
      setSuccess(message);
      setActionError('');
      setConflict('');
      try {
        await loadAuxiliary();
      } catch {
        // The main update succeeded; auxiliary data can refresh on reload.
      }
    },
    [loadAuxiliary],
  );

  const handleActionError = useCallback((error) => {
    if (error instanceof ApiError && error.status === 409 && error.code === 'VERSION_CONFLICT') {
      setConflict(
        'This incident was changed by another user or request. Your change was not saved. Reload the latest data before you try again.',
      );
      return;
    }
    setActionError(errorMessage(error));
  }, []);

  async function handleTransition(toStatus) {
    setTransitioning(toStatus);
    setActionError('');
    setConflict('');
    setSuccess('');
    try {
      const payload = await api.post(`/incidents/${incidentId}/transitions`, {
        toStatus,
        expectedVersion: incident.version,
      });
      await handleChanged(payload.data.incident, `Status changed to ${toStatus}.`);
    } catch (error) {
      handleActionError(error);
    } finally {
      setTransitioning('');
    }
  }

  if (loading) return <Loading label="Loading incident…" />;
  if (loadError) return <ErrorState message={loadError} onRetry={load} />;
  if (!incident) return null;

  const transitions = allowedTransitionsFor(incident.status);

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/incidents">Incidents</Link> <span aria-hidden="true">/</span>{' '}
        <span>{incident.title}</span>
      </div>

      <div className="page-header">
        <div>
          <h1>
            {incident.title} <SimulatedBadge origin={incident.dataOrigin} />
          </h1>
          <p className="muted">
            Incident <code>{incident.id}</code> · version {incident.version}
          </p>
        </div>
        <div className="inline-badges">
          <SeverityBadge severity={incident.severity} />
          <StatusBadge status={incident.status} />
        </div>
      </div>

      {success ? (
        <Notice tone="success" dismissible onDismiss={() => setSuccess('')}>
          {success}
        </Notice>
      ) : null}
      {actionError ? (
        <Notice tone="error" dismissible onDismiss={() => setActionError('')}>
          {actionError}
        </Notice>
      ) : null}
      {conflict ? (
        <Notice tone="warning">
          <p>{conflict}</p>
          <button type="button" className="button button-secondary" onClick={load}>
            Reload latest incident
          </button>
        </Notice>
      ) : null}

      <section className="panel" aria-labelledby="overview-heading">
        <h2 id="overview-heading">Overview</h2>
        <dl className="detail-grid">
          <div>
            <dt>Service</dt>
            <dd>
              {incident.service ? (
                <Link to={`/services/${incident.serviceId}`}>{incident.service.name}</Link>
              ) : (
                '—'
              )}
            </dd>
          </div>
          <div>
            <dt>Assignee</dt>
            <dd>{incident.assignee?.name ?? 'Unassigned'}</dd>
          </div>
          <div>
            <dt>Created by</dt>
            <dd>{incident.createdBy?.name ?? '—'}</dd>
          </div>
          <div>
            <dt>Created</dt>
            <dd>{formatDateTime(incident.createdAt)}</dd>
          </div>
          <div>
            <dt>Last updated</dt>
            <dd>{formatDateTime(incident.updatedAt)}</dd>
          </div>
          <div>
            <dt>Last resolved</dt>
            <dd>{formatDateTime(incident.resolvedAt)}</dd>
          </div>
        </dl>
        <h3>Description</h3>
        <p className="pre-line">{incident.description}</p>
      </section>

      <section className="panel" aria-labelledby="lifecycle-heading">
        <h2 id="lifecycle-heading">Lifecycle</h2>
        <p className="muted">
          Allowed transitions follow the documented lifecycle table. The server checks the transition,
          the resolution gate and the incident version.
        </p>
        {!canWrite ? (
          <Notice tone="info">Viewers have read-only access. Only an Engineer or Admin can change status.</Notice>
        ) : null}
        <div className="transition-buttons">
          {transitions.length === 0 ? (
            <p>No further transitions are available from {incident.status}.</p>
          ) : (
            transitions.map((toStatus) => {
              const reason = transitionUnavailableReason(incident, toStatus);
              const disabled = !canWrite || Boolean(reason) || Boolean(transitioning);
              return (
                <div key={toStatus} className="transition-item">
                  <button
                    type="button"
                    className="button button-primary"
                    disabled={disabled}
                    onClick={() => handleTransition(toStatus)}
                    title={reason ?? undefined}
                  >
                    {transitioning === toStatus
                      ? 'Applying…'
                      : transitionLabel(incident.status, toStatus)}
                  </button>
                  {reason ? <p className="field-hint">{reason}</p> : null}
                </div>
              );
            })
          )}
        </div>
      </section>

      {canWrite ? (
        <IncidentEditPanel
          incident={incident}
          engineers={engineers}
          onChanged={handleChanged}
          onError={handleActionError}
        />
      ) : null}

      <InvestigationSection
        incident={incident}
        canWrite={canWrite}
        engineers={engineers}
        onChanged={handleChanged}
        onError={handleActionError}
      />

      <SimilarIncidentsPanel similar={similar} />
      <ReviewPanel
        incident={incident}
        review={review}
        canWrite={canWrite}
        engineers={engineers}
        onReviewChange={(nextReview) => setReview(nextReview)}
      />

      <section className="panel" aria-labelledby="runbooks-heading">
        <h2 id="runbooks-heading">Linked runbooks</h2>
        {runbooks.length === 0 ? (
          <p className="muted">No runbooks are linked to this incident yet.</p>
        ) : (
          <ul className="link-list">
            {runbooks.map((runbook) => (
              <li key={runbook.id}>
                <Link to={`/runbooks/${runbook.id}`}>{runbook.title}</Link>{' '}
                <span className="badge badge-neutral">{runbook.category}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <EventsPanel events={events} />
    </div>
  );
}
