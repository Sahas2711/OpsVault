import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen } from '@testing-library/react';
import { renderAt, mockApi, ok } from '../tests/helpers.jsx';
import { makeUser, emptySummary, pageOf } from '../tests/fixtures.js';

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

describe('Protected routing and role-aware navigation', () => {
  it('redirects an unauthenticated visitor to the login page', async () => {
    const calls = mockApi([]);
    renderAt('/incidents', { token: null });

    expect(await screen.findByRole('heading', { name: 'Sign in to OpsVault' })).toBeInTheDocument();
    expect(calls).toHaveLength(0);
  });

  it('hides write actions and the Users link from a Viewer', async () => {
    mockApi([
      { method: 'GET', path: '/auth/me', respond: ok({ user: makeUser({ role: 'Viewer', name: 'Val Viewer' }) }) },
      { method: 'GET', path: /^\/incidents\?/, respond: ok(pageOf([])) },
      { method: 'GET', path: /^\/services\?/, respond: ok(pageOf([])) },
    ]);

    renderAt('/incidents');
    expect(await screen.findByRole('heading', { name: 'Incidents' })).toBeInTheDocument();
    expect(screen.getByTestId('user-role')).toHaveTextContent('Viewer');
    expect(screen.queryByRole('link', { name: 'New incident' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument();
    expect(await screen.findByText('No incidents recorded yet')).toBeInTheDocument();
  });

  it('shows the Users link and create actions to an Admin', async () => {
    mockApi([
      { method: 'GET', path: '/auth/me', respond: ok({ user: makeUser({ role: 'Admin' }) }) },
      { method: 'GET', path: '/analytics/summary', respond: ok({ summary: emptySummary() }) },
      { method: 'GET', path: /^\/incidents\?/, respond: ok(pageOf([])) },
    ]);

    renderAt('/');
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Users' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'New incident' })).toBeInTheDocument();
  });
});
