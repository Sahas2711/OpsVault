import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { EmptyState, ErrorState, Loading } from '../../components/Feedback.jsx';
import { CriticalityBadge, HealthBadge, SimulatedBadge } from '../../components/Badge.jsx';
import { Pagination } from '../../components/Pagination.jsx';
import { FormField } from '../../components/FormField.jsx';
import { api, errorMessage, toQuery } from '../../services/api.js';
import { canManageServices } from '../../lib/format.js';
import { CRITICALITIES, ENVIRONMENTS } from '../../lib/constants.js';

export default function ServicesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState({ items: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const filters = {
    q: searchParams.get('q') ?? '',
    environment: searchParams.get('environment') ?? '',
    criticality: searchParams.get('criticality') ?? '',
    page: Number(searchParams.get('page') ?? '1') || 1,
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.get(
        `/services${toQuery({
          q: filters.q,
          environment: filters.environment,
          criticality: filters.criticality,
          page: filters.page,
          limit: 10,
        })}`,
      );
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

  const hasFilters = Boolean(filters.q || filters.environment || filters.criticality);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Services</h1>
          <p className="muted">Service registry with owners, criticality and recorded health state.</p>
        </div>
        {canManageServices(user) ? (
          <Link to="/services/new" className="button button-primary">
            New service
          </Link>
        ) : null}
      </div>

      <section className="filters" aria-label="Service filters">
        <form onSubmit={handleSearchSubmit} className="filter-row">
          <FormField id="service-search" label="Search service name">
            {(props) => (
              <input
                {...props}
                type="search"
                name="q"
                defaultValue={filters.q}
                key={filters.q}
                maxLength={100}
              />
            )}
          </FormField>
          <FormField id="service-environment" label="Environment">
            {(props) => (
              <select
                {...props}
                value={filters.environment}
                onChange={(event) => updateFilter('environment', event.target.value)}
              >
                <option value="">All environments</option>
                {ENVIRONMENTS.map((environment) => (
                  <option key={environment} value={environment}>
                    {environment}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField id="service-criticality" label="Criticality">
            {(props) => (
              <select
                {...props}
                value={filters.criticality}
                onChange={(event) => updateFilter('criticality', event.target.value)}
              >
                <option value="">All criticalities</option>
                {CRITICALITIES.map((criticality) => (
                  <option key={criticality} value={criticality}>
                    {criticality}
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
        <Loading label="Loading services…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : result.items.length === 0 ? (
        <EmptyState title={hasFilters ? 'No services match these filters' : 'No services registered yet'}>
          {hasFilters
            ? 'Clear or change the filters to see more results.'
            : canManageServices(user)
              ? 'Create the first service to start recording incidents against it.'
              : 'Ask an Admin to create the first service.'}
        </EmptyState>
      ) : (
        <>
          <div className="table-wrap panel">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Environment</th>
                  <th>Criticality</th>
                  <th>Owner</th>
                  <th>Health</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((service) => (
                  <tr key={service.id}>
                    <td>
                      <Link to={`/services/${service.id}`}>{service.name}</Link>{' '}
                      <SimulatedBadge origin={service.dataOrigin} />
                    </td>
                    <td>{service.environment}</td>
                    <td>
                      <CriticalityBadge criticality={service.criticality} />
                    </td>
                    <td>{service.owner?.name ?? '—'}</td>
                    <td>
                      <HealthBadge status={service.healthStatus} source={service.healthSource} />
                    </td>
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
