import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { EmptyState, ErrorState, Loading, Notice } from '../../components/Feedback.jsx';
import { SeverityBadge, SimulatedBadge, StatusBadge } from '../../components/Badge.jsx';
import { api, errorMessage, toQuery } from '../../services/api.js';
import { canWriteIncidents, formatDateTime, formatHours } from '../../lib/format.js';
import { SEVERITIES, STATUSES } from '../../lib/constants.js';

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [summaryPayload, recentPayload] = await Promise.all([
        api.get('/analytics/summary'),
        api.get(`/incidents${toQuery({ limit: 5, sort: 'createdAt', order: 'desc' })}`),
      ]);
      setSummary(summaryPayload.data.summary);
      setRecent(recentPayload.data.items);
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loading label="Loading dashboard…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const hasIncidents = summary.totals.incidents > 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Operational summary from the stored incident records.</p>
        </div>
        {canWriteIncidents(user) ? (
          <Link to="/incidents/new" className="button button-primary">
            New incident
          </Link>
        ) : null}
      </div>

      {summary.totals.simulated > 0 ? (
        <Notice tone="info">
          <strong>SIMULATED:</strong> {summary.totals.simulated} of {summary.totals.incidents}{' '}
          incident records are fictional demonstration data created by the seed script.
        </Notice>
      ) : null}

      {!hasIncidents ? (
        <EmptyState title="No incidents recorded yet">
          <p>
            {canWriteIncidents(user)
              ? 'Create the first incident to start building operational history.'
              : 'Ask an Engineer or Admin to create the first incident.'}
          </p>
        </EmptyState>
      ) : (
        <>
          <section className="stat-grid" aria-label="Incident totals">
            <div className="stat-card">
              <span className="stat-label">Total incidents</span>
              <span className="stat-value">{summary.totals.incidents}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Open (active)</span>
              <span className="stat-value">{summary.totals.open}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Resolved or closed</span>
              <span className="stat-value">{summary.totals.resolved}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Mean time to resolve</span>
              <span className="stat-value">
                {summary.mttr.available ? formatHours(summary.mttr.overallHours) : 'Insufficient data'}
              </span>
              {!summary.mttr.available ? (
                <span className="stat-hint">{summary.mttr.insufficientReason}</span>
              ) : (
                <span className="stat-hint">
                  {summary.mttr.resolvedIncidentCount} resolved incident
                  {summary.mttr.resolvedIncidentCount === 1 ? '' : 's'}
                </span>
              )}
            </div>
            <div className="stat-card">
              <span className="stat-label">Recurrence flags</span>
              <span className="stat-value">{summary.recurrenceCount}</span>
              <span className="stat-hint">Earlier resolved incident with the same service and category</span>
            </div>
          </section>

          <div className="grid-2">
            <section className="panel" aria-labelledby="status-heading">
              <h2 id="status-heading">Incidents by status</h2>
              <ul className="bar-list">
                {STATUSES.map((status) => {
                  const count = summary.statusCounts[status] ?? 0;
                  const width = summary.totals.incidents
                    ? Math.round((count / summary.totals.incidents) * 100)
                    : 0;
                  return (
                    <li key={status}>
                      <span className="bar-label">{status}</span>
                      <span className="bar-track" aria-hidden="true">
                        <span className="bar-fill" style={{ width: `${width}%` }} />
                      </span>
                      <span className="bar-value">{count}</span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="panel" aria-labelledby="severity-heading">
              <h2 id="severity-heading">Incidents by severity</h2>
              <ul className="bar-list">
                {SEVERITIES.map((severity) => {
                  const count = summary.severityCounts[severity] ?? 0;
                  const width = summary.totals.incidents
                    ? Math.round((count / summary.totals.incidents) * 100)
                    : 0;
                  return (
                    <li key={severity}>
                      <span className="bar-label">{severity}</span>
                      <span className="bar-track" aria-hidden="true">
                        <span className="bar-fill" style={{ width: `${width}%` }} />
                      </span>
                      <span className="bar-value">{count}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <section className="panel" aria-labelledby="recent-heading">
            <div className="panel-header">
              <h2 id="recent-heading">Recent incidents</h2>
              <Link to="/incidents">View all incidents</Link>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Service</th>
                    <th>Severity</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((incident) => (
                    <tr key={incident.id}>
                      <td>
                        <Link to={`/incidents/${incident.id}`}>{incident.title}</Link>{' '}
                        <SimulatedBadge origin={incident.dataOrigin} />
                      </td>
                      <td>{incident.service?.name ?? '—'}</td>
                      <td>
                        <SeverityBadge severity={incident.severity} />
                      </td>
                      <td>
                        <StatusBadge status={incident.status} />
                      </td>
                      <td>{formatDateTime(incident.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
