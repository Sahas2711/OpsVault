import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { ErrorState, Loading } from '../../components/Feedback.jsx';
import { SimulatedBadge } from '../../components/Badge.jsx';
import { api, errorMessage } from '../../services/api.js';
import { canWriteIncidents, formatDateTime } from '../../lib/format.js';

export default function RunbookDetailPage() {
  const { runbookId } = useParams();
  const { user } = useAuth();
  const [runbook, setRunbook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.get(`/runbooks/${runbookId}`);
      setRunbook(payload.data.runbook);
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [runbookId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loading label="Loading runbook…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!runbook) return null;

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/runbooks">Runbooks</Link> <span aria-hidden="true">/</span>{' '}
        <span>{runbook.title}</span>
      </div>

      <div className="page-header">
        <div>
          <h1>
            {runbook.title} <SimulatedBadge origin={runbook.dataOrigin} />
          </h1>
          <p className="muted">
            <span className="badge badge-neutral">{runbook.category}</span> · created by{' '}
            {runbook.createdBy?.name ?? 'Unknown'} · updated {formatDateTime(runbook.updatedAt)}
          </p>
        </div>
        {canWriteIncidents(user) ? (
          <Link to={`/runbooks/${runbook.id}/edit`} className="button button-primary">
            Edit runbook
          </Link>
        ) : null}
      </div>

      <section className="panel">
        <h2>Instructions</h2>
        <div className="runbook-instructions pre-line">{runbook.instructions}</div>
      </section>

      <div className="grid-2">
        <section className="panel">
          <h2>Linked services</h2>
          {runbook.serviceIds.length === 0 ? (
            <p className="muted">No services linked.</p>
          ) : (
            <ul className="link-list">
              {runbook.serviceIds.map((service) => (
                <li key={service.id}>
                  {service.name ? (
                    <Link to={`/services/${service.id}`}>{service.name}</Link>
                  ) : (
                    `Unavailable service (${service.id})`
                  )}
                  {service.environment ? (
                    <span className="muted"> · {service.environment}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel">
          <h2>Linked incidents</h2>
          {runbook.incidentIds.length === 0 ? (
            <p className="muted">No incidents linked.</p>
          ) : (
            <ul className="link-list">
              {runbook.incidentIds.map((incident) => (
                <li key={incident.id}>
                  {incident.title ? (
                    <Link to={`/incidents/${incident.id}`}>{incident.title}</Link>
                  ) : (
                    `Unavailable incident (${incident.id})`
                  )}
                  {incident.status ? <span className="muted"> · {incident.status}</span> : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
