import { vi } from 'vitest';
import { render } from '@testing-library/react';
import App from '../app/App.jsx';

export function ok(data = {}, meta) {
  return { status: 200, body: { success: true, data, ...(meta ? { meta } : {}) } };
}

export function created(data = {}) {
  return { status: 201, body: { success: true, data } };
}

export function fail(status, code, message, details) {
  return {
    status,
    body: { success: false, error: { code, message, ...(details ? { details } : {}) } },
  };
}

/**
 * Stub global fetch with a small method + path router. Returns the recorded
 * calls so tests can assert on request bodies and headers.
 */
export function mockApi(handlers) {
  const calls = [];
  const fetchMock = vi.fn(async (url, init = {}) => {
    const method = (init.method || 'GET').toUpperCase();
    const path = String(url)
      .replace(/^https?:\/\/[^/]+/, '')
      .replace(/^\/api\/v1/, '');
    const body = init.body ? JSON.parse(init.body) : undefined;
    calls.push({ method, path, body, headers: init.headers });
    const handler = handlers.find(
      (entry) =>
        entry.method === method &&
        (entry.path instanceof RegExp ? entry.path.test(path) : entry.path === path),
    );
    if (!handler) throw new Error(`No mock handler for ${method} ${path}`);
    const result = typeof handler.respond === 'function' ? handler.respond(body, path) : handler.respond;
    return {
      ok: (result.status ?? 200) < 400,
      status: result.status ?? 200,
      json: async () => result.body,
    };
  });
  vi.stubGlobal('fetch', fetchMock);
  return calls;
}

export function renderAt(path, { token = 'test-token' } = {}) {
  window.localStorage.clear();
  if (token) window.localStorage.setItem('opsvault.token', token);
  window.history.pushState({}, '', path);
  return render(<App />);
}
