import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { EmptyState, ErrorState, Loading } from '../../components/Feedback.jsx';
import { SeverityBadge, SimulatedBadge, StatusBadge } from '../../components/Badge.jsx';
import { Pagination } from '../../components/Pagination.jsx';
import { FormField } from '../../components/FormField.jsx';
import { api, errorMessage, toQuery } from '../../services/api.js';
import { canWriteIncidents, formatDateTime } from '../../lib/format.js';
import { SEVERITIES, STATUSES } from '../../lib/constants.js';

export default function IncidentsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [result, setResult] = useState({ items: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const filters = {
    q: searchParams.get('q') ?? '',
    status: searchParams.get('status') ?? '',
    severity: searchParams.get('severity') ?? '',
    serviceId: searchParams.get('serviceId') ?? '',
    page: Number(searchParams.get('page') ?? '1') || 1,
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = toQuery({
        q: filters.q,
        status: filters.status,
        severity: filters.severity,
        serviceId: filters.serviceId,
        page: filters.page,
        limit: 10,
      });
      const payload = await api.get(`/incidents${query}`);
      setResult({ items: payload.data.items, meta: payload.meta });
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api
      .get(`/services${toQuery({ limit: 100 })}`)
      .then((payload) => setServices(payload.data.items))
      .catch(() => setServices([]));
  }, []);

  function updateFilter(name, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== 'page') next.delete('page');
    setSearchParams(next, { replace: true });
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    updateFilter('q', event.currentTarget.elements.q.value.trim());
  }

  function setPage(page) {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(page));
    setSearchParams(next, { replace: true });
  }

  const hasFilters = Boolean(filters.q || filters.status || filters.severity || filters.serviceId);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Incidents</h1>
          <p className="muted">Search, filter and open incident records.</p>
        </div>
        {canWriteIncidents(user) ? (
          <Link to="/incidents/new" className="button button-primary">
            New incident
          </Link>
        ) : null}
      </div>

      <section className="filters" aria-label="Incident filters">
        <form onSubmit={handleSearchSubmit} className="filter-row">
          <FormField id="incident-search" label="Search title or description">
            {(props) => (
              <input
                {...props}
                type="search"
                name="q"
                defaultValue={filters.q}
                key={filters.q}
                placeholder="Keyword"
                maxLength={100}
              />
            )}
          </FormField>
          <FormField id="incident-status" label="Status">
            {(props) => (
              <select
                {...props}
                value={filters.status}
                onChange={(event) => updateFilter('status', event.target.value)}
              >
                <option value="">All statuses</option>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField id="incident-severity" label="Severity">
            {(props) => (
              <select
                {...props}
                value={filters.severity}
                onChange={(event) => updateFilter('severity', event.target.value)}
              >
                <option value="">All severities</option>
                {SEVERITIES.map((severity) => (
                  <option key={severity} value={severity}>
                    {severity}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField id="incident-service-filter" label="Service">
            {(props) => (
              <select
                {...props}
                value={filters.serviceId}
                onChange={(event) => updateFilter('serviceId', event.target.value)}
              >
                <option value="">All services</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <div className="filter-actions">
            <button type="submit" className="button button-secondary">
              Apply search
            </button>
          </div>
        </form>
      </section>

      {loading ? (
        <Loading label="Loading incidents…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : result.items.length === 0 ? (
        <EmptyState title={hasFilters ? 'No incidents match these filters' : 'No incidents recorded yet'}>
          {hasFilters ? 'Clear or change the filters to see more results.' : null}
        </EmptyState>
      ) : (
        <>
          <div className="table-wrap panel">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Service</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Assignee</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((incident) => (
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
                    <td>{incident.assignee?.name ?? 'Unassigned'}</td>
                    <td>{formatDateTime(incident.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={result.meta} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
