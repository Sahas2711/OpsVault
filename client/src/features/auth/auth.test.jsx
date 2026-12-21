import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderAt, mockApi, ok, created, fail } from '../../tests/helpers.jsx';
import { makeUser, emptySummary, pageOf } from '../../tests/fixtures.js';

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

describe('Authentication screens', () => {
  it('signs in and opens the dashboard', async () => {
    const user = makeUser({ role: 'Engineer', name: 'Ellis Engineer', email: 'ellis@opsvault.invalid' });
    const calls = mockApi([
      {
        method: 'POST',
        path: '/auth/login',
        respond: ok({ token: 'jwt-token', tokenType: 'Bearer', user }),
      },
      { method: 'GET', path: '/analytics/summary', respond: ok({ summary: emptySummary() }) },
      { method: 'GET', path: /^\/incidents\?/, respond: ok(pageOf([])) },
    ]);

    renderAt('/login', { token: null });
    await userEvent.type(screen.getByLabelText(/email/i), 'ellis@opsvault.invalid');
    await userEvent.type(screen.getByLabelText(/^password/i), 'correct-horse-battery');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByTestId('user-role')).toHaveTextContent('Engineer');
    const loginCall = calls.find((call) => call.method === 'POST' && call.path === '/auth/login');
    expect(loginCall.body).toEqual({
      email: 'ellis@opsvault.invalid',
      password: 'correct-horse-battery',
    });
    expect(window.localStorage.getItem('opsvault.token')).toBe('jwt-token');
  });

  it('shows an error for invalid credentials and stays on the login page', async () => {
    mockApi([
      {
        method: 'POST',
        path: '/auth/login',
        respond: fail(401, 'INVALID_CREDENTIALS', 'Invalid email or password'),
      },
    ]);

    renderAt('/login', { token: null });
    await userEvent.type(screen.getByLabelText(/email/i), 'ellis@opsvault.invalid');
    await userEvent.type(screen.getByLabelText(/^password/i), 'wrong-password-123');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sign in to OpsVault' })).toBeInTheDocument();
    expect(window.localStorage.getItem('opsvault.token')).toBeNull();
  });

  it('registers a new Viewer account and returns to login', async () => {
    const calls = mockApi([
      {
        method: 'POST',
        path: '/auth/register',
        respond: created({ user: makeUser({ id: 'u-new', name: 'Wren Viewer', role: 'Viewer' }) }),
      },
    ]);

    renderAt('/register', { token: null });
    await userEvent.type(screen.getByLabelText(/name/i), 'Wren Viewer');
    await userEvent.type(screen.getByLabelText(/email/i), 'wren@opsvault.invalid');
    await userEvent.type(screen.getByLabelText(/^password/i), 'twelve-characters');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText(/Registration complete/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sign in to OpsVault' })).toBeInTheDocument();
    const registerCall = calls.find((call) => call.path === '/auth/register');
    expect(registerCall.body).toEqual({
      name: 'Wren Viewer',
      email: 'wren@opsvault.invalid',
      password: 'twelve-characters',
    });
    expect(registerCall.body).not.toHaveProperty('role');
  });
});
