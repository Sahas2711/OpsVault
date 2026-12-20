import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/env.js';
import {
  clearDatabase,
  connectTestDatabase,
  disconnectTestDatabase,
} from '../helpers/database.js';
import { createAdmin, createEngineer, createViewer, tokenFor } from '../helpers/factories.js';
import { Service } from '../../src/modules/services/service.model.js';
import { Incident } from '../../src/modules/incidents/incident.model.js';

describe('reliability analytics summary', () => {
  let app;
  let admin;
  let engineer;
  let viewer;
  let payments;
  let search;

  beforeAll(async () => {
    ({ app } = createTestApp());
    await connectTestDatabase();
  });

  async function seed() {
    admin = await createAdmin();
    engineer = await createEngineer();
    viewer = await createViewer();
    payments = await Service.create({
      name: 'Payments API',
      normalizedName: 'payments api',
      environment: 'Production',
      ownerUserId: admin.id,
      criticality: 'High',
    });
    search = await Service.create({
      name: 'Search API',
      normalizedName: 'search api',
      environment: 'Production',
      ownerUserId: admin.id,
      criticality: 'Medium',
    });

    const author = engineer.user._id;
    await Incident.create([
      {
        title: 'Checkout pool exhaustion one',
        description: 'Simulated incident one',
        severity: 'SEV2',
        status: 'Resolved',
        serviceId: payments._id,
        createdBy: author,
        createdAt: new Date('2026-11-01T00:00:00.000Z'),
        resolvedAt: new Date('2026-11-01T02:00:00.000Z'),
        confirmedRootCause: {
          description: 'Pool exhausted',
          category: 'Capacity',
          confirmedBy: author,
          confirmedAt: new Date('2026-11-01T01:30:00.000Z'),
        },
        resolutionSummary: 'Pool increased',
      },
      {
        title: 'Checkout pool exhaustion two',
        description: 'Simulated incident two',
        severity: 'SEV2',
        status: 'Mitigated',
        serviceId: payments._id,
        createdBy: author,
        createdAt: new Date('2026-11-08T00:00:00.000Z'),
        confirmedRootCause: {
          description: 'Pool exhausted again',
          category: 'Capacity',
          confirmedBy: author,
          confirmedAt: new Date('2026-11-08T01:00:00.000Z'),
        },
        resolutionSummary: null,
      },
      {
        title: 'Search replica lag incident',
        description: 'Simulated incident three',
        severity: 'SEV3',
        status: 'Open',
        serviceId: search._id,
        createdBy: author,
        createdAt: new Date('2026-11-10T00:00:00.000Z'),
        dataOrigin: 'SIMULATED',
      },
    ]);
  }

  function viewerAuth() {
    return { Authorization: `Bearer ${tokenFor(viewer.user)}` };
  }

  afterEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  it('requires authentication', async () => {
    const response = await request(app).get('/api/v1/analytics/summary');
    expect(response.status).toBe(401);
  });

  it('returns real counts, MTTR, per-service and recurrence data to any authenticated role', async () => {
    await seed();
    const response = await request(app).get('/api/v1/analytics/summary').set(viewerAuth());
    expect(response.status).toBe(200);
    const summary = response.body.data.summary;

    expect(summary.totals).toEqual({ incidents: 3, open: 2, resolved: 1, simulated: 1 });
    expect(summary.statusCounts).toMatchObject({
      Open: 1,
      Investigating: 0,
      Mitigated: 1,
      Resolved: 1,
      Closed: 0,
    });
    expect(summary.severityCounts).toMatchObject({ SEV1: 0, SEV2: 2, SEV3: 1, SEV4: 0 });
    // Only the Resolved incident has resolvedAt: 2 hours.
    expect(summary.mttr.available).toBe(true);
    expect(summary.mttr.overallHours).toBe(2);
    expect(summary.mttr.resolvedIncidentCount).toBe(1);
    expect(summary.mttr.byService).toEqual([
      { serviceId: String(payments._id), serviceName: 'Payments API', mttrHours: 2 },
    ]);
    expect(summary.frequencyByPeriod).toEqual([{ period: '2026-11', count: 3 }]);
    expect(summary.recurrenceCount).toBe(1);
    expect(summary.rootCauseCategoryCounts).toEqual([{ category: 'Capacity', count: 2 }]);

    const paymentsStats = summary.perService.find(
      (service) => service.serviceId === String(payments._id),
    );
    expect(paymentsStats).toMatchObject({
      serviceName: 'Payments API',
      total: 2,
      open: 1,
      resolved: 1,
      recurrenceCount: 1,
      mttrHours: 2,
    });
    const searchStats = summary.perService.find(
      (service) => service.serviceId === String(search._id),
    );
    expect(searchStats).toMatchObject({ total: 1, open: 1, resolved: 0, mttrHours: null });
  });

  it('reports insufficient MTTR data on an empty database', async () => {
    viewer = await createViewer();
    const response = await request(app).get('/api/v1/analytics/summary').set(viewerAuth());
    expect(response.status).toBe(200);
    const summary = response.body.data.summary;
    expect(summary.totals.incidents).toBe(0);
    expect(summary.mttr.available).toBe(false);
    expect(summary.mttr.overallHours).toBeNull();
    expect(summary.mttr.insufficientReason).toBeTruthy();
  });
});
