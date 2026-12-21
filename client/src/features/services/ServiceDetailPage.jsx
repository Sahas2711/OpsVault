import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { EmptyState, ErrorState, Loading, Notice } from '../../components/Feedback.jsx';
import {
  CriticalityBadge,
  HealthBadge,
  SeverityBadge,
  SimulatedBadge,
  StatusBadge,
} from '../../components/Badge.jsx';
import { Pagination } from '../../components/Pagination.jsx';
import { FormField, errorMap } from '../../components/FormField.jsx';
import { api, errorMessage, toQuery } from '../../services/api.js';
import { canManageServices, formatDateTime } from '../../lib/format.js';
import { HEALTH_SOURCES, HEALTH_STATUSES } from '../../lib/constants.js';

export default function ServiceDetailPage() {
  const { serviceId } = useParams();
  const { user } = useAuth();
  const canWrite = canManageServices(user);

  const [service, setService] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [healthForm, setHealthForm] = useState({ healthStatus: 'Unknown', healthSource: 'Manual' });
  const [healthError, setHealthError] = useState('');
  const [healthFieldErrors, setHealthFieldErrors] = useState({});
  const [healthSuccess, setHealthSuccess] = useState('');
  const [savingHealth, setSavingHealth] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.get(`/services/${serviceId}${toQuery({ page, limit: 5 })}`);
      setService(payload.data.service);
      setIncidents(payload.data.incidents);
      setMeta(payload.meta);
      setHealthForm({
        healthStatus: payload.data.service.healthStatus,
        healthSource: payload.data.service.healthSource,
      });
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [serviceId, page]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleHealthSubmit(event) {
    event.preventDefault();
    setSavingHealth(true);
    setHealthError('');
    setHealthFieldErrors({});
    setHealthSuccess('');
    try {
      const payload = await api.patch(`/services/${serviceId}/health`, healthForm);
      setService(payload.data.service);
      setHealthForm({
        healthStatus: payload.data.service.healthStatus,
        healthSource: payload.data.service.healthSource,
      });
      setHealthSuccess('Recorded health status updated.');
    } catch (requestError) {
      setHealthError(errorMessage(requestError));
      setHealthFieldErrors(errorMap(requestError));
    } finally {
      setSavingHealth(false);
    }
  }

  if (loading) return <Loading label="Loading service…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!service) return null;

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/services">Services</Link> <span aria-hidden="true">/</span> <span>{service.name}</span>
      </div>

      <div className="page-header">
        <div>
          <h1>
            {service.name} <SimulatedBadge origin={service.dataOrigin} />
          </h1>
          <p className="muted">
            {service.environment} · <CriticalityBadge criticality={service.criticality} />{' '}
            <HealthBadge status={service.healthStatus} source={service.healthSource} />
          </p>
        </div>
        {canWrite ? (
          <Link to={`/services/${service.id}/edit`} className="button button-primary">
            Edit service
          </Link>
        ) : null}
      </div>

      <section className="panel">
        <dl className="detail-grid">
          <div>
            <dt>Owner</dt>
            <dd>{service.owner?.name ?? '—'}</dd>
          </div>
          <div>
            <dt>Health status</dt>
            <dd>
              {service.healthStatus} (source: {service.healthSource})
            </dd>
          </div>
          <div>
            <dt>Created</dt>
            <dd>{formatDateTime(service.createdAt)}</dd>
          </div>
          <div>
            <dt>Updated</dt>
            <dd>{formatDateTime(service.updatedAt)}</dd>
          </div>
        </dl>
        <h3>Description</h3>
        <p className="pre-line">{service.description || 'No description recorded.'}</p>
        <p className="muted">
          Health values are recorded manually or come from labelled simulated seed data. OpsVault does
          not run automatic monitoring checks.
        </p>
      </section>

      {canWrite ? (
        <section className="panel" aria-labelledby="health-heading">
          <h2 id="health-heading">Update recorded health</h2>
          {healthSuccess ? <Notice tone="success">{healthSuccess}</Notice> : null}
          {healthError ? <Notice tone="error">{healthError}</Notice> : null}
          <form onSubmit={handleHealthSubmit} className="inline-form" noValidate>
            <FormField id="health-status" label="Health status" error={healthFieldErrors.healthStatus}>
              {(props) => (
                <select
                  {...props}
                  value={healthForm.healthStatus}
                  onChange={(event) =>
                    setHealthForm((current) => ({ ...current, healthStatus: event.target.value }))
                  }
                >
                  {HEALTH_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
            <FormField id="health-source" label="Health source" error={healthFieldErrors.healthSource}>
              {(props) => (
                <select
                  {...props}
                  value={healthForm.healthSource}
                  onChange={(event) =>
                    setHealthForm((current) => ({ ...current, healthSource: event.target.value }))
                  }
                >
                  {HEALTH_SOURCES.map((source) => (
                    <option key={source} value={source}>
                      {source}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
            <button type="submit" className="button button-secondary" disabled={savingHealth}>
              {savingHealth ? 'Saving…' : 'Save health status'}
            </button>
          </form>
        </section>
      ) : null}

      <section className="panel" aria-labelledby="related-heading">
        <h2 id="related-heading">Related incidents</h2>
        {incidents.length === 0 ? (
          <EmptyState title="No incidents recorded for this service" />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Severity</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {incidents.map((incident) => (
                    <tr key={incident.id}>
                      <td>
                        <Link to={`/incidents/${incident.id}`}>{incident.title}</Link>{' '}
                        <SimulatedBadge origin={incident.dataOrigin} />
                      </td>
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
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </section>
    </div>
  );
}
