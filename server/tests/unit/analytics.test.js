import { describe, expect, it } from 'vitest';
import { computeAnalytics, markRecurrences } from '../../src/modules/analytics/analytics.calculations.js';

const services = [
  { _id: 'svc-1', name: 'Payments API' },
  { _id: 'svc-2', name: 'Search API' },
];

function incident(id, overrides = {}) {
  return {
    _id: id,
    status: 'Open',
    severity: 'SEV3',
    serviceId: 'svc-1',
    createdAt: new Date('2026-11-01T00:00:00.000Z'),
    resolvedAt: null,
    confirmedRootCause: null,
    dataOrigin: 'USER',
    ...overrides,
  };
}

const fixtures = [
  // Resolved after 2 hours on Payments, Capacity.
  incident('a', {
    status: 'Resolved',
    severity: 'SEV2',
    serviceId: 'svc-1',
    createdAt: new Date('2026-11-01T00:00:00.000Z'),
    resolvedAt: new Date('2026-11-01T02:00:00.000Z'),
    confirmedRootCause: { category: 'Capacity' },
  }),
  // Resolved after 4 hours on Payments, Capacity -> recurrence.
  incident('b', {
    status: 'Closed',
    severity: 'SEV1',
    serviceId: 'svc-1',
    createdAt: new Date('2026-11-08T00:00:00.000Z'),
    resolvedAt: new Date('2026-11-08T04:00:00.000Z'),
    confirmedRootCause: { category: 'Capacity' },
  }),
  // Resolved after 6 hours on Search, Database -> no earlier same category.
  incident('c', {
    status: 'Resolved',
    severity: 'SEV3',
    serviceId: 'svc-2',
    createdAt: new Date('2026-11-10T00:00:00.000Z'),
    resolvedAt: new Date('2026-11-10T06:00:00.000Z'),
    confirmedRootCause: { category: 'Database' },
    dataOrigin: 'SIMULATED',
  }),
  incident('d', { status: 'Investigating', severity: 'SEV4', serviceId: 'svc-2', createdAt: new Date('2026-12-01T00:00:00.000Z') }),
  incident('e', { status: 'Mitigated', severity: 'SEV2', serviceId: 'svc-1', createdAt: new Date('2026-12-02T00:00:00.000Z') }),
  incident('f', { status: 'Open', severity: 'SEV3', serviceId: 'svc-1', createdAt: new Date('2026-12-05T00:00:00.000Z'), confirmedRootCause: { category: 'Capacity' } }),
];

describe('markRecurrences (BRL-018)', () => {
  it('flags only incidents with an earlier resolved incident on the same service and category', () => {
    const flags = markRecurrences(fixtures);
    expect(flags.get('a')).toBe(false);
    expect(flags.get('b')).toBe(true);
    expect(flags.get('c')).toBe(false);
    expect(flags.get('d')).toBe(false);
    expect(flags.get('e')).toBe(false);
    expect(flags.get('f')).toBe(true);
  });

  it('does not flag a later resolved incident for an earlier one', () => {
    const reversed = [...fixtures].reverse();
    const flags = markRecurrences(reversed);
    expect(flags.get('a')).toBe(false);
    expect(flags.get('b')).toBe(true);
  });
});

describe('computeAnalytics', () => {
  it('matches a hand-calculated fixture', () => {
    const result = computeAnalytics({ incidents: fixtures, services });

    expect(result.totals).toEqual({ incidents: 6, open: 3, resolved: 3, simulated: 1 });
    expect(result.statusCounts).toEqual({
      Open: 1,
      Investigating: 1,
      Mitigated: 1,
      Resolved: 2,
      Closed: 1,
    });
    expect(result.severityCounts).toEqual({ SEV1: 1, SEV2: 2, SEV3: 2, SEV4: 1 });
    const severitySum = Object.values(result.severityCounts).reduce((sum, count) => sum + count, 0);
    expect(severitySum).toBe(6);

    // MTTR = mean(2h, 4h, 6h) = 4h.
    expect(result.mttr.available).toBe(true);
    expect(result.mttr.overallHours).toBe(4);
    expect(result.mttr.resolvedIncidentCount).toBe(3);
    expect(result.mttr.byService).toEqual([
      { serviceId: 'svc-1', serviceName: 'Payments API', mttrHours: 3 },
      { serviceId: 'svc-2', serviceName: 'Search API', mttrHours: 6 },
    ]);

    expect(result.frequencyByPeriod).toEqual([
      { period: '2026-11', count: 3 },
      { period: '2026-12', count: 3 },
    ]);

    expect(result.recurrenceCount).toBe(2);
    expect(result.rootCauseCategoryCounts).toEqual([
      { category: 'Capacity', count: 3 },
      { category: 'Database', count: 1 },
    ]);

    const payments = result.perService.find((service) => service.serviceId === 'svc-1');
    expect(payments).toMatchObject({
      serviceName: 'Payments API',
      total: 4,
      open: 2,
      resolved: 2,
      recurrenceCount: 2,
      mttrHours: 3,
    });
    const search = result.perService.find((service) => service.serviceId === 'svc-2');
    expect(search).toMatchObject({ total: 2, open: 1, resolved: 1, recurrenceCount: 0, mttrHours: 6 });
  });

  it('reports insufficient data instead of a number when nothing is resolved', () => {
    const result = computeAnalytics({
      incidents: [incident('x', { status: 'Investigating' })],
      services,
    });
    expect(result.mttr.available).toBe(false);
    expect(result.mttr.overallHours).toBeNull();
    expect(result.mttr.byService).toEqual([]);
    expect(result.mttr.insufficientReason).toBeTruthy();
    expect(result.totals).toEqual({ incidents: 1, open: 1, resolved: 0, simulated: 0 });
  });

  it('returns zeroed structure for an empty dataset', () => {
    const result = computeAnalytics({ incidents: [], services });
    expect(result.totals.incidents).toBe(0);
    expect(result.recurrenceCount).toBe(0);
    expect(result.rootCauseCategoryCounts).toEqual([]);
    expect(result.frequencyByPeriod).toEqual([]);
    expect(result.perService).toHaveLength(2);
    expect(result.mttr.available).toBe(false);
  });
});
