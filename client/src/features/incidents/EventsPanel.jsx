import { describeValue } from '../../lib/format.js';
import { formatDateTime } from '../../lib/format.js';

const EVENT_LABELS = {
  CREATED: 'Created',
  FIELD_UPDATED: 'Field updated',
  STATUS_CHANGED: 'Status changed',
  ASSIGNEE_CHANGED: 'Assignee changed',
  SEVERITY_CHANGED: 'Severity changed',
  INVESTIGATION_UPDATED: 'Investigation updated',
  ROOT_CAUSE_CONFIRMED: 'Root cause confirmed',
};

export default function EventsPanel({ events }) {
  return (
    <section className="panel" aria-labelledby="history-heading">
      <h2 id="history-heading">Incident history</h2>
      <p className="muted">
        Immutable audit events. History is append-only and cannot be edited or deleted.
      </p>
      {events.length === 0 ? (
        <p className="muted">No history events are recorded for this incident.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>When</th>
                <th>Event</th>
                <th>Field</th>
                <th>Previous</th>
                <th>New</th>
                <th>Actor</th>
                <th>Version</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td>{formatDateTime(event.occurredAt)}</td>
                  <td>{EVENT_LABELS[event.eventType] ?? event.eventType}</td>
                  <td>{event.field ?? '—'}</td>
                  <td className="cell-wrap">{describeValue(event.oldValue)}</td>
                  <td className="cell-wrap">{describeValue(event.newValue)}</td>
                  <td>{event.actor?.name ?? '—'}</td>
                  <td>{event.version}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
