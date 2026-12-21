import { useCallback, useEffect, useState } from 'react';
import { EmptyState, ErrorState, Loading, Notice } from '../../components/Feedback.jsx';
import { api, errorMessage } from '../../services/api.js';
import { formatDateTime, formatHours } from '../../lib/format.js';
import { SEVERITIES, STATUSES } from '../../lib/constants.js';

export default function AnalyticsPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.get('/analytics/summary');
      setSummary(payload.data.summary);
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loading label="Calculating analytics…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!summary) return null;

  if (summary.totals.incidents === 0) {
    return (
      <div>
        <div className="page-header">
          <h1>Reliability analytics</h1>
        </div>
        <EmptyState title="No incident data yet">
          Analytics appear after incidents are recorded. No metrics are invented for an empty dataset.
        </EmptyState>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Reliability analytics</h1>
          <p className="muted">Calculated from stored incidents at {formatDateTime(summary.generatedAt)}.</p>
        </div>
      </div>

      {summary.totals.simulated > 0 ? (
        <Notice tone="info">
          <strong>SIMULATED data included:</strong> {summary.totals.simulated} of{' '}
          {summary.totals.incidents} incidents come from the fictional seed dataset.
        </Notice>
      ) : null}

      <section className="stat-grid" aria-label="Key metrics">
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
          <span className="stat-hint">
            {summary.mttr.available
              ? `${summary.mttr.resolvedIncidentCount} resolved incident${
                  summary.mttr.resolvedIncidentCount === 1 ? '' : 's'
                }`
              : summary.mttr.insufficientReason}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Recurrence flags</span>
          <span className="stat-value">{summary.recurrenceCount}</span>
        </div>
      </section>

      <p className="muted">
        MTTR is the mean of (last resolved timestamp minus created timestamp) for incidents that are
        currently Resolved or Closed. Reopened incidents that are not currently Resolved or Closed are
        excluded.
      </p>

      <div className="grid-2">
        <section className="panel" aria-labelledby="analytics-status-heading">
          <h2 id="analytics-status-heading">By status</h2>
          <ul className="bar-list">
            {STATUSES.map((status) => {
              const count = summary.statusCounts[status] ?? 0;
              const width = Math.round((count / summary.totals.incidents) * 100);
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
        <section className="panel" aria-labelledby="analytics-severity-heading">
          <h2 id="analytics-severity-heading">By severity</h2>
          <ul className="bar-list">
            {SEVERITIES.map((severity) => {
              const count = summary.severityCounts[severity] ?? 0;
              const width = Math.round((count / summary.totals.incidents) * 100);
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

      <section className="panel" aria-labelledby="per-service-heading">
        <h2 id="per-service-heading">Per-service statistics</h2>
        {summary.perService.length === 0 ? (
          <p className="muted">No services with incidents.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Total</th>
                  <th>Open</th>
                  <th>Resolved / closed</th>
                  <th>Recurrences</th>
                  <th>MTTR</th>
                </tr>
              </thead>
              <tbody>
                {summary.perService.map((row) => (
                  <tr key={row.serviceId}>
                    <td>{row.serviceName}</td>
                    <td>{row.total}</td>
                    <td>{row.open}</td>
                    <td>{row.resolved}</td>
                    <td>{row.recurrenceCount}</td>
                    <td>{row.mttrHours === null ? '—' : formatHours(row.mttrHours)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid-2">
        <section className="panel" aria-labelledby="root-cause-heading">
          <h2 id="root-cause-heading">Confirmed root-cause categories</h2>
          {summary.rootCauseCategoryCounts.length === 0 ? (
            <p className="muted">No confirmed root causes recorded yet.</p>
          ) : (
            <ul className="simple-list">
              {summary.rootCauseCategoryCounts.map((row) => (
                <li key={row.category}>
                  <span>{row.category}</span>
                  <strong>{row.count}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel" aria-labelledby="frequency-heading">
          <h2 id="frequency-heading">Incident frequency by month (UTC)</h2>
          {summary.frequencyByPeriod.length === 0 ? (
            <p className="muted">No frequency data.</p>
          ) : (
            <ul className="simple-list">
              {summary.frequencyByPeriod.map((row) => (
                <li key={row.period}>
                  <span>{row.period}</span>
                  <strong>{row.count}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
