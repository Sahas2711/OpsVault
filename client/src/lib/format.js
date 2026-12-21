import { ALLOWED_TRANSITIONS, TRANSITION_LABELS } from './constants.js';

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' });
}

export function formatHours(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—';
  return `${value.toFixed(2)} h`;
}

export function canWriteIncidents(user) {
  return user?.role === 'Admin' || user?.role === 'Engineer';
}

export function canManageServices(user) {
  // Temporary policy pending OI-12: Admin-only service writes.
  return user?.role === 'Admin';
}

export function allowedTransitionsFor(status) {
  return ALLOWED_TRANSITIONS[status] ?? [];
}

export function transitionLabel(fromStatus, toStatus) {
  return TRANSITION_LABELS[fromStatus]?.[toStatus] ?? `Move to ${toStatus}`;
}

/**
 * Explain why a transition button is unavailable, using only facts the UI has.
 * The server still performs the authoritative check.
 */
export function transitionUnavailableReason(incident, toStatus) {
  if (toStatus !== 'Resolved') return null;
  const missing = [];
  if (!incident.confirmedRootCause) {
    missing.push('a confirmed root cause with a category');
  } else if (!incident.confirmedRootCause.category) {
    missing.push('a root-cause category');
  }
  if (!incident.resolutionSummary || incident.resolutionSummary.trim() === '') {
    missing.push('a resolution summary');
  }
  if (missing.length === 0) return null;
  return `Resolving needs ${missing.join(' and ')}. Add them in the investigation section first.`;
}

export function describeValue(value) {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'string') return value.length > 160 ? `${value.slice(0, 157)}...` : value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.join(', ');
  return JSON.stringify(value);
}
