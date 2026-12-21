/**
 * Shared API client.
 * - Adds the Authorization bearer token from local storage.
 * - Normalizes errors into ApiError with code, status, details and requestId.
 * - Dispatches an "opsvault:unauthorized" event when the token is rejected so
 *   the auth provider can clear the expired session.
 */
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1').replace(
  /\/+$/,
  '',
);

const TOKEN_KEY = 'opsvault.token';

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Storage can be unavailable in some privacy modes. The session still works in memory.
  }
}

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'REQUEST_FAILED', details, requestId } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }
}

export function toQuery(params = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, token = getToken(), signal } = options;
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the OpsVault API. Check your connection and try again.', {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const error = payload?.error ?? {};
    const apiError = new ApiError(error.message || `Request failed with status ${response.status}`, {
      status: response.status,
      code: error.code || 'REQUEST_FAILED',
      details: error.details,
      requestId: payload?.requestId,
    });
    if (response.status === 401 && token && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('opsvault:unauthorized'));
    }
    throw apiError;
  }

  return payload;
}

export const api = {
  get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
  post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => apiRequest(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => apiRequest(path, { ...options, method: 'PATCH', body }),
};

export function errorMessage(error) {
  if (error instanceof ApiError) {
    if (Array.isArray(error.details) && error.details.length > 0) {
      return `${error.message}: ${error.details.map((detail) => `${detail.field}: ${detail.message}`).join('; ')}`;
    }
    return error.message;
  }
  return error?.message || 'Something went wrong.';
}
