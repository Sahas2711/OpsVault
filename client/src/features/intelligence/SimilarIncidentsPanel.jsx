import { Link } from 'react-router-dom';
import { Badge, SeverityBadge, SimulatedBadge, StatusBadge } from '../../components/Badge.jsx';
import { formatDateTime } from '../../lib/format.js';

function formatWeight(weight) {
  return `${Math.round(weight * 100)}%`;
}

function formatPoints(contribution) {
  return `${(contribution * 100).toFixed(1)} pts`;
}

export default function SimilarIncidentsPanel({ similar }) {
  if (!similar) return null;
  const { matches, recurrence, model } = similar;

  return (
    <section className="panel" aria-labelledby="similar-heading">
      <h2 id="similar-heading">Similar incidents</h2>
      <p className="muted">
        Deterministic rule-based matching ({model.version}). The score is the weighted sum of the
        factors below. It is not machine learning or semantic analysis.
      </p>

      {recurrence.isRecurrence ? (
        <div className="notice notice-warning" role="status">
          <div className="notice-body">
            <strong>Recurrence flagged:</strong> {recurrence.explanation}{' '}
            {recurrence.matchedIncident ? (
              <>
                Earlier incident:{' '}
                <Link to={`/incidents/${recurrence.matchedIncident.id}`}>
                  {recurrence.matchedIncident.title}
                </Link>
              </>
            ) : null}
          </div>
        </div>
      ) : (
        <p className="muted">
          <strong>Recurrence:</strong> {recurrence.explanation}
        </p>
      )}

      <details className="model-details">
        <summary>Scoring factors and weights</summary>
        <ul className="weight-list">
          {model.weights.map((entry) => (
            <li key={entry.key}>
              <span>{entry.label}</span>
              <span>{formatWeight(entry.weight)}</span>
            </li>
          ))}
        </ul>
        <p className="muted">
          Candidates with a score below {model.threshold} are not shown. Ties are ordered by the most
          recently resolved incident.
        </p>
      </details>

      {matches.length === 0 ? (
        <div className="empty-state">
          <h3>No similar incidents found</h3>
          <p className="muted">
            No stored incident scored at or above the threshold. Nothing is fabricated when no match
            exists.
          </p>
        </div>
      ) : (
        <ol className="match-list">
          {matches.map((match) => (
            <li key={match.incident.id} className="match-card">
              <div className="match-header">
                <div>
                  <h3>
                    <Link to={`/incidents/${match.incident.id}`}>{match.incident.title}</Link>{' '}
                    <SimulatedBadge origin={match.incident.dataOrigin} />
                  </h3>
                  <p className="meta">
                    {match.incident.service?.name ?? 'Unknown service'} ·{' '}
                    {formatDateTime(match.incident.createdAt)}
                    {match.incident.resolvedAt
                      ? ` · resolved ${formatDateTime(match.incident.resolvedAt)}`
                      : ''}
                  </p>
                  <div className="inline-badges">
                    <SeverityBadge severity={match.incident.severity} />
                    <StatusBadge status={match.incident.status} />
                    {match.isResolved ? <Badge tone="success">Resolved history</Badge> : null}
                  </div>
                </div>
                <div className="score-box" aria-label={`Similarity score ${match.score} of 100`}>
                  <span className="score-value">{match.score}</span>
                  <span className="score-label">score / 100</span>
                </div>
              </div>

              <div className="table-wrap">
                <table className="factor-table">
                  <thead>
                    <tr>
                      <th>Factor</th>
                      <th>Weight</th>
                      <th>Match</th>
                      <th>Points</th>
                      <th>Why</th>
                    </tr>
                  </thead>
                  <tbody>
                    {match.factors.map((factor) => (
                      <tr key={factor.key}>
                        <td>{factor.label}</td>
                        <td>{formatWeight(factor.weight)}</td>
                        <td>
                          <span className="bar-track" aria-hidden="true">
                            <span
                              className="bar-fill"
                              style={{ width: `${Math.round(factor.value * 100)}%` }}
                            />
                          </span>{' '}
                          {Math.round(factor.value * 100)}%
                        </td>
                        <td>{formatPoints(factor.contribution)}</td>
                        <td>{factor.explanation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {match.isResolved ? (
                <div className="resolution-box">
                  <h4>Past resolution</h4>
                  <p>
                    <strong>Confirmed cause:</strong>{' '}
                    {match.resolution.confirmedRootCause
                      ? `${match.resolution.confirmedRootCause.description} (${match.resolution.confirmedRootCause.category})`
                      : '—'}
                  </p>
                  <p>
                    <strong>Resolution summary:</strong> {match.resolution.summary ?? '—'}
                  </p>
                  <p>
                    <strong>Corrective actions:</strong>
                  </p>
                  {match.resolution.correctiveActions.length === 0 ? (
                    <p className="muted">No corrective actions recorded.</p>
                  ) : (
                    <ul>
                      {match.resolution.correctiveActions.map((action) => (
                        <li key={action.id}>
                          {action.description} ({action.status})
                        </li>
                      ))}
                    </ul>
                  )}
                  <p>
                    <strong>Linked runbooks:</strong>
                  </p>
                  {match.resolution.linkedRunbooks.length === 0 ? (
                    <p className="muted">No linked runbooks.</p>
                  ) : (
                    <ul>
                      {match.resolution.linkedRunbooks.map((runbook) => (
                        <li key={runbook.id}>
                          <Link to={`/runbooks/${runbook.id}`}>{runbook.title}</Link> (
                          {runbook.category})
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <p className="muted">
                  This candidate is not Resolved or Closed, so it has no past resolution details yet.
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
