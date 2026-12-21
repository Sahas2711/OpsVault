import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { EmptyState, ErrorState, Loading, Notice } from '../../components/Feedback.jsx';
import { Pagination } from '../../components/Pagination.jsx';
import { FormField } from '../../components/FormField.jsx';
import { api, errorMessage, toQuery } from '../../services/api.js';
import { formatDateTime } from '../../lib/format.js';

const ROLE_OPTIONS = ['Admin', 'Engineer', 'Viewer'];

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState({ items: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');
  const [savingId, setSavingId] = useState('');

  const filters = {
    q: searchParams.get('q') ?? '',
    role: searchParams.get('role') ?? '',
    page: Number(searchParams.get('page') ?? '1') || 1,
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.get(
        `/users${toQuery({
          q: filters.q,
          role: filters.role,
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

  async function changeRole(target, nextRole) {
    setActionError('');
    setSuccess('');
    setSavingId(target.id);
    try {
      const payload = await api.patch(`/users/${target.id}/role`, { role: nextRole });
      setResult((current) => ({
        ...current,
        items: current.items.map((item) => (item.id === target.id ? payload.data.user : item)),
      }));
      setSuccess(`${payload.data.user.name} is now ${payload.data.user.role}.`);
      if (target.id === currentUser.id) {
        // Refresh the session user so role-aware navigation matches the server.
        window.location.reload();
      }
    } catch (requestError) {
      setActionError(errorMessage(requestError));
    } finally {
      setSavingId('');
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p className="muted">
            Admin-only user administration. New registrations receive the Viewer role.
          </p>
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

      <section className="filters" aria-label="User filters">
        <form onSubmit={handleSearchSubmit} className="filter-row">
          <FormField id="user-search" label="Search name or email">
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
          <FormField id="user-role-filter" label="Role">
            {(props) => (
              <select
                {...props}
                value={filters.role}
                onChange={(event) => updateFilter('role', event.target.value)}
              >
                <option value="">All roles</option>
                {ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role}>
                    {role}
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
        <Loading label="Loading users…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : result.items.length === 0 ? (
        <EmptyState title="No users match these filters" />
      ) : (
        <>
          <div className="table-wrap panel">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((account) => (
                  <tr key={account.id}>
                    <td>
                      {account.name}
                      {account.id === currentUser.id ? <span className="muted"> (you)</span> : null}
                    </td>
                    <td>{account.email}</td>
                    <td>
                      <select
                        aria-label={`Role for ${account.name}`}
                        value={account.role}
                        disabled={savingId === account.id}
                        onChange={(event) => changeRole(account, event.target.value)}
                      >
                        {ROLE_OPTIONS.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{formatDateTime(account.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={result.meta} onPageChange={setPage} />
        </>
      )}

      <p className="muted">
        The last remaining Admin cannot be demoted. The server rejects this with a conflict response.
      </p>
    </div>
  );
}
