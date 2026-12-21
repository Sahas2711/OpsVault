/**
 * Incident lifecycle rules (SRS §6, BRL-007, BRL-008).
 *
 * This transition table is a Phase 3 proposal pending owner approval.
 * Do not add transitions without updating the specification.
 */
export const INCIDENT_STATUSES = Object.freeze([
  'Open',
  'Investigating',
  'Mitigated',
  'Resolved',
  'Closed',
]);

export const ALLOWED_TRANSITIONS = Object.freeze({
  Open: Object.freeze(['Investigating']),
  Investigating: Object.freeze(['Mitigated']),
  Mitigated: Object.freeze(['Resolved']),
  Resolved: Object.freeze(['Closed', 'Investigating']),
  Closed: Object.freeze(['Investigating']),
});

export function getAllowedTransitions(fromStatus) {
  return ALLOWED_TRANSITIONS[fromStatus] ?? [];
}

export function isTransitionAllowed(fromStatus, toStatus) {
  return getAllowedTransitions(fromStatus).includes(toStatus);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Resolution gate (PR-INC-005, AT-001): an incident can move to Resolved only
 * when it has one confirmed root cause with a category and a resolution summary.
 */
export function checkResolutionGate(incident) {
  const missing = [];
  const cause = incident?.confirmedRootCause;
  if (!cause) {
    missing.push({
      field: 'confirmedRootCause',
      message: 'A confirmed root cause with a category is required before resolving',
    });
  } else {
    if (!isNonEmptyString(cause.description)) {
      missing.push({ field: 'confirmedRootCause.description', message: 'Confirmed root cause description is required' });
    }
    if (!isNonEmptyString(cause.category)) {
      missing.push({ field: 'confirmedRootCause.category', message: 'Confirmed root cause category is required' });
    }
  }
  if (!isNonEmptyString(incident?.resolutionSummary)) {
    missing.push({ field: 'resolutionSummary', message: 'Resolution summary is required before resolving' });
  }
  return { ok: missing.length === 0, missing };
}
