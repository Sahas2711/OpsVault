import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { EmptyState, ErrorState, Loading } from '../../components/Feedback.jsx';
import { SimulatedBadge } from '../../components/Badge.jsx';
import { Pagination } from '../../components/Pagination.jsx';
import { FormField } from '../../components/FormField.jsx';
import { api, errorMessage, toQuery } from '../../services/api.js';
import { canWriteIncidents, formatDateTime } from '../../lib/format.js';
import { RUNBOOK_CATEGORIES } from '../../lib/constants.js';

export default function RunbooksPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState({ items: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const filters = {
    q: searchParams.get('q') ?? '',
    category: searchParams.get('category') ?? '',
    page: Number(searchParams.get('page') ?? '1') || 1,
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.get(
        `/runbooks${toQuery({
          q: filters.q,
          category: filters.category,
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

  const hasFilters = Boolean(filters.q || filters.category);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Runbooks</h1>
          <p className="muted">Reusable operational procedures linked to services and incidents.</p>
        </div>
        {canWriteIncidents(user) ? (
          <Link to="/runbooks/new" className="button button-primary">
            New runbook
          </Link>
        ) : null}
      </div>

      <section className="filters" aria-label="Runbook filters">
        <form onSubmit={handleSearchSubmit} className="filter-row">
          <FormField id="runbook-search" label="Search title or instructions">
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
          <FormField id="runbook-category-filter" label="Category">
            {(props) => (
              <select
                {...props}
                value={filters.category}
                onChange={(event) => updateFilter('category', event.target.value)}
              >
                <option value="">All categories</option>
                {RUNBOOK_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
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
        <Loading label="Loading runbooks…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : result.items.length === 0 ? (
        <EmptyState title={hasFilters ? 'No runbooks match these filters' : 'No runbooks written yet'}>
          {hasFilters
            ? 'Clear or change the filters to see more results.'
            : canWriteIncidents(user)
              ? 'Create a runbook to capture a known procedure.'
              : 'Ask an Engineer or Admin to create the first runbook.'}
        </EmptyState>
      ) : (
        <>
          <div className="table-wrap panel">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Services</th>
                  <th>Incidents</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((runbook) => (
                  <tr key={runbook.id}>
                    <td>
                      <Link to={`/runbooks/${runbook.id}`}>{runbook.title}</Link>{' '}
                      <SimulatedBadge origin={runbook.dataOrigin} />
                    </td>
                    <td>
                      <span className="badge badge-neutral">{runbook.category}</span>
                    </td>
                    <td>{runbook.serviceIds.length}</td>
                    <td>{runbook.incidentIds.length}</td>
                    <td>{formatDateTime(runbook.updatedAt)}</td>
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
