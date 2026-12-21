export const ROLES = Object.freeze({
  ADMIN: 'Admin',
  ENGINEER: 'Engineer',
  VIEWER: 'Viewer',
});

export const STATUSES = ['Open', 'Investigating', 'Mitigated', 'Resolved', 'Closed'];
export const SEVERITIES = ['SEV1', 'SEV2', 'SEV3', 'SEV4'];
export const ENVIRONMENTS = ['Development', 'Staging', 'Production'];
export const CRITICALITIES = ['Critical', 'High', 'Medium', 'Low'];
export const HEALTH_STATUSES = ['Healthy', 'Degraded', 'Down', 'Unknown'];
export const HEALTH_SOURCES = ['Manual', 'Simulated'];
export const ROOT_CAUSE_CATEGORIES = [
  'Application Defect',
  'Configuration Error',
  'Capacity',
  'Database',
  'Network',
  'Dependency Failure',
  'Change Management',
  'Security',
  'Human Error',
  'Other',
];
export const ACTION_TYPES = ['Corrective', 'Preventive'];
export const ACTION_STATUSES = ['Open', 'InProgress', 'Done'];
export const RUNBOOK_CATEGORIES = [
  'Database',
  'Deployment',
  'Networking',
  'Performance',
  'Recovery',
  'Security',
  'Service Maintenance',
  'Other',
];

// Mirrors docs/02-requirements/SRS.md §6. The server remains authoritative.
export const ALLOWED_TRANSITIONS = Object.freeze({
  Open: ['Investigating'],
  Investigating: ['Mitigated'],
  Mitigated: ['Resolved'],
  Resolved: ['Closed', 'Investigating'],
  Closed: ['Investigating'],
});

export const TRANSITION_LABELS = Object.freeze({
  Open: { Investigating: 'Start investigating' },
  Investigating: { Mitigated: 'Mark mitigated' },
  Mitigated: { Resolved: 'Resolve incident' },
  Resolved: { Closed: 'Close incident', Investigating: 'Reopen (investigating)' },
  Closed: { Investigating: 'Reopen (investigating)' },
});

export const SEVERITY_DESCRIPTIONS = Object.freeze({
  SEV1: 'SEV1: critical outage or major data loss (proposed definition)',
  SEV2: 'SEV2: high impact on a core workflow (proposed definition)',
  SEV3: 'SEV3: moderate, limited impact (proposed definition)',
  SEV4: 'SEV4: low impact or informational (proposed definition)',
});
