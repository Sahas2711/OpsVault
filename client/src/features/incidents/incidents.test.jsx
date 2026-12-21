import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderAt, mockApi, ok, fail } from '../../tests/helpers.jsx';
import { makeUser, makeIncident, pageOf } from '../../tests/fixtures.js';

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

describe('Incident list', () => {
  it('lists incidents and applies a search filter', async () => {
    const incident = makeIncident();
    const calls = mockApi([
      { method: 'GET', path: '/auth/me', respond: ok({ user: makeUser({ role: 'Viewer' }) }) },
      { method: 'GET', path: /^\/services\?/, respond: ok(pageOf([])) },
      { method: 'GET', path: /^\/incidents\?/, respond: ok(pageOf([incident])) },
    ]);

    renderAt('/incidents');
    expect(await screen.findByRole('link', { name: incident.title })).toBeInTheDocument();
    expect(screen.getByText('Checkout API')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(/search title or description/i), 'latency');
    await userEvent.click(screen.getByRole('button', { name: 'Apply search' }));

    await vi.waitFor(() => {
      const last = calls.filter((call) => call.path.startsWith('/incidents?')).at(-1);
      expect(last.path).toContain('q=latency');
    });
  });

  it('shows an error state and recovers on retry', async () => {
    let attempts = 0;
    mockApi([
      { method: 'GET', path: '/auth/me', respond: ok({ user: makeUser({ role: 'Viewer' }) }) },
      { method: 'GET', path: /^\/services\?/, respond: ok(pageOf([])) },
      {
        method: 'GET',
        path: /^\/incidents\?/,
        respond: () => {
          attempts += 1;
          return attempts === 1
            ? fail(500, 'INTERNAL_ERROR', 'Unexpected server error')
            : ok(pageOf([makeIncident()]));
        },
      },
    ]);

    renderAt('/incidents');
    expect(await screen.findByText('Could not load this data')).toBeInTheDocument();
    expect(screen.getByText('Unexpected server error')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'Checkout API latency spike' })).toBeInTheDocument();
    expect(attempts).toBe(2);
  });
});
