export function makeUser(overrides = {}) {
  return {
    id: 'u-admin',
    name: 'Avery Admin',
    email: 'avery@opsvault.invalid',
    role: 'Admin',
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  };
}

export function pageOf(items = [], meta = {}) {
  return {
    items,
    meta: {
      page: meta.page ?? 1,
      limit: meta.limit ?? 10,
      total: meta.total ?? items.length,
      totalPages: meta.totalPages ?? (items.length > 0 ? 1 : 0),
      ...meta,
    },
  };
}

export function emptySummary() {
  return {
    generatedAt: '2026-12-20T12:00:00.000Z',
    totals: { incidents: 0, open: 0, resolved: 0, simulated: 0 },
    statusCounts: {},
    severityCounts: {},
    mttr: {
      available: false,
      overallHours: null,
      resolvedIncidentCount: 0,
      insufficientReason: 'No resolved incidents with a resolution timestamp yet.',
      byService: [],
    },
    frequencyByPeriod: [],
    perService: [],
    recurrenceCount: 0,
    rootCauseCategoryCounts: [],
  };
}

export function makeIncident(overrides = {}) {
  return {
    id: 'inc-1',
    title: 'Checkout API latency spike',
    description: 'Requests to the checkout service slowed down for several minutes.',
    severity: 'SEV2',
    status: 'Open',
    serviceId: 'svc-1',
    service: { id: 'svc-1', name: 'Checkout API' },
    assigneeId: null,
    assignee: null,
    createdBy: { id: 'u-admin', name: 'Avery Admin' },
    version: 1,
    resolvedAt: null,
    createdAt: '2026-12-10T09:00:00.000Z',
    updatedAt: '2026-12-10T09:00:00.000Z',
    dataOrigin: 'USER',
    confirmedRootCauseCategory: null,
    symptoms: [],
    impact: '',
    suspectedRootCauses: [],
    confirmedRootCause: null,
    resolutionSummary: null,
    timeline: [],
    actions: [],
    ...overrides,
  };
}

export function emptySimilar() {
  return {
    sourceIncidentId: 'inc-1',
    model: {
      version: 'intelligence-rules-v1',
      threshold: 15,
      type: 'deterministic-rule-based',
      weights: [{ key: 'sameService', label: 'Same service', weight: 0.3 }],
    },
    recurrence: {
      isRecurrence: false,
      reason: 'UNCONFIRMED_CAUSE',
      explanation:
        'Recurrence cannot be determined until this incident has a confirmed root-cause category.',
      matchedIncident: null,
    },
    matches: [],
  };
}

export function similarWithMatch() {
  return {
    sourceIncidentId: 'inc-1',
    model: {
      version: 'intelligence-rules-v1',
      threshold: 15,
      type: 'deterministic-rule-based',
      weights: [
        { key: 'sameService', label: 'Same service', weight: 0.3 },
        { key: 'rootCauseMatch', label: 'Root-cause match', weight: 0.15 },
      ],
    },
    recurrence: {
      isRecurrence: true,
      reason: 'MATCH',
      explanation:
        'An earlier resolved incident on the same service has the same confirmed root-cause category "Database".',
      matchedIncident: {
        id: 'inc-0',
        title: 'Checkout API database connection pool exhausted',
        status: 'Resolved',
        resolvedAt: '2026-12-02T11:00:00.000Z',
        confirmedRootCauseCategory: 'Database',
        resolutionSummary: 'Raised the pool limit and added an alert.',
      },
    },
    matches: [
      {
        incident: {
          id: 'inc-0',
          title: 'Checkout API database connection pool exhausted',
          description: 'Pool saturated during peak traffic.',
          severity: 'SEV2',
          status: 'Resolved',
          service: { id: 'svc-1', name: 'Checkout API' },
          createdAt: '2026-12-02T09:00:00.000Z',
          resolvedAt: '2026-12-02T11:00:00.000Z',
          dataOrigin: 'SIMULATED',
        },
        score: 62.5,
        factors: [
          {
            key: 'sameService',
            label: 'Same service',
            weight: 0.3,
            value: 1,
            contribution: 0.3,
            explanation: 'Both incidents belong to the same service (Checkout API).',
          },
          {
            key: 'rootCauseMatch',
            label: 'Root-cause match',
            weight: 0.15,
            value: 1,
            contribution: 0.15,
            explanation: 'Both incidents have the confirmed root-cause category "Database".',
          },
        ],
        isResolved: true,
        resolution: {
          summary: 'Raised the pool limit and added an alert.',
          confirmedRootCause: {
            description: 'Connection pool limit was too low for peak traffic.',
            category: 'Database',
          },
          correctiveActions: [
            { id: 'act-1', description: 'Increase database connection pool size', status: 'Done' },
          ],
          linkedRunbooks: [{ id: 'rb-1', title: 'Database connection pool recovery', category: 'Database' }],
        },
      },
    ],
  };
}
