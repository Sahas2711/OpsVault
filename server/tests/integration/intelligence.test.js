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
import { Runbook } from '../../src/modules/runbooks/runbook.model.js';

const DAY = 24 * 60 * 60 * 1000;
const BASE_TIME = new Date('2026-11-01T00:00:00.000Z').getTime();

function at(days) {
  return new Date(BASE_TIME + days * DAY);
}

function incidentData(overrides) {
  return {
    status: 'Mitigated',
    version: 3,
    symptoms: [],
    assigneeId: null,
    resolvedAt: null,
    confirmedRootCause: null,
    resolutionSummary: null,
    dataOrigin: 'USER',
    ...overrides,
  };
}

describe('incident intelligence: similarity and recurrence', () => {
  let app;
  let admin;
  let engineer;
  let viewer;
  let payments;
  let search;
  let notifications;
  let facilities;
  let ids;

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
    notifications = await Service.create({
      name: 'Notification Worker',
      normalizedName: 'notification worker',
      environment: 'Staging',
      ownerUserId: admin.id,
      criticality: 'Low',
    });
    facilities = await Service.create({
      name: 'Facilities Portal',
      normalizedName: 'facilities portal',
      environment: 'Development',
      ownerUserId: admin.id,
      criticality: 'Low',
    });
    const author = engineer.user._id;

    const earlierSameCause = await Incident.create(
      incidentData({
        title: 'Checkout requests fail with connection pool exhaustion',
        description:
          'Simulated checkout requests returned HTTP 5xx while the database connection pool was exhausted under peak traffic.',
        severity: 'SEV2',
        status: 'Resolved',
        serviceId: payments._id,
        createdBy: author,
        createdAt: at(1),
        resolvedAt: at(2),
        symptoms: ['HTTP 5xx spike', 'database pool saturation'],
        confirmedRootCause: {
          description: 'Database connection pool exhausted',
          category: 'Capacity',
          confirmedBy: author,
          confirmedAt: at(2),
        },
        resolutionSummary: 'Increased the database connection pool size.',
        actions: [
          {
            description: 'Increase database connection pool size',
            type: 'Corrective',
            status: 'Done',
            ownerId: author,
          },
        ],
      }),
    );

    const sameServiceDifferentCause = await Incident.create(
      incidentData({
        title: 'Checkout latency grows after configuration reload',
        description: 'Simulated slow checkout responses after a configuration reload changed cache timeouts.',
        severity: 'SEV3',
        status: 'Resolved',
        serviceId: payments._id,
        createdBy: author,
        createdAt: at(3),
        resolvedAt: at(3.5),
        symptoms: ['Elevated response latency'],
        confirmedRootCause: {
          description: 'Cache timeout value configured too low',
          category: 'Configuration Error',
          confirmedBy: author,
          confirmedAt: at(3.5),
        },
        resolutionSummary: 'Reverted the caching configuration.',
      }),
    );

    const differentServiceMatchingText = await Incident.create(
      incidentData({
        title: 'Search API fails with database connection pool exhaustion',
        description:
          'Simulated search requests returned HTTP 5xx while the database connection pool was exhausted.',
        severity: 'SEV2',
        status: 'Resolved',
        serviceId: search._id,
        createdBy: author,
        createdAt: at(0.5),
        resolvedAt: at(1.5),
        symptoms: ['HTTP 5xx spike'],
        confirmedRootCause: {
          description: 'Database connection pool exhausted',
          category: 'Capacity',
          confirmedBy: author,
          confirmedAt: at(1.5),
        },
        resolutionSummary: 'Rebalanced search traffic across replicas.',
      }),
    );

    const similarSymptoms = await Incident.create(
      incidentData({
        title: 'Notification delivery spikes during batch send',
        description: 'Simulated notification delivery slowdown during a large batch send.',
        severity: 'SEV4',
        status: 'Open',
        version: 1,
        serviceId: notifications._id,
        createdBy: author,
        createdAt: at(4),
        symptoms: ['HTTP 5xx spike', 'database pool saturation'],
      }),
    );

    const unrelated = await Incident.create(
      incidentData({
        title: 'Office printer jammed on floor three',
        description: 'Paper tray replacement instructions for the office printer.',
        severity: 'SEV4',
        status: 'Open',
        version: 1,
        serviceId: facilities._id,
        createdBy: author,
        createdAt: at(4.2),
      }),
    );

    const laterSameCause = await Incident.create(
      incidentData({
        title: 'Checkout requests fail with pool exhaustion again',
        description: 'Simulated checkout failures from a saturated database connection pool.',
        severity: 'SEV2',
        status: 'Resolved',
        serviceId: payments._id,
        createdBy: author,
        createdAt: at(8),
        resolvedAt: at(8.5),
        symptoms: ['HTTP 5xx spike'],
        confirmedRootCause: {
          description: 'Connection pool saturated',
          category: 'Capacity',
          confirmedBy: author,
          confirmedAt: at(8.5),
        },
        resolutionSummary: 'Pool size increased again.',
      }),
    );

    const source = await Incident.create(
      incidentData({
        title: 'Checkout requests fail with database pool exhaustion',
        description:
          'Simulated checkout requests return HTTP 5xx when the database connection pool is exhausted under peak traffic.',
        severity: 'SEV2',
        status: 'Mitigated',
        serviceId: payments._id,
        createdBy: author,
        createdAt: at(5),
        symptoms: ['HTTP 5xx spike', 'database pool saturation'],
        confirmedRootCause: {
          description: 'Database connection pool saturated',
          category: 'Capacity',
          confirmedBy: author,
          confirmedAt: at(5.5),
        },
        resolutionSummary: 'Pool capacity increased.',
      }),
    );

    const sourceWithoutCause = await Incident.create(
      incidentData({
        title: 'Notification worker timeouts during batch send',
        description: 'Simulated worker timeouts while a batch send saturated the queue.',
        severity: 'SEV3',
        status: 'Open',
        version: 1,
        serviceId: notifications._id,
        createdBy: author,
        createdAt: at(6),
        symptoms: ['HTTP 5xx spike'],
      }),
    );

    const runbook = await Runbook.create({
      title: 'Recover checkout database connectivity',
      category: 'Database',
      instructions: '1. Confirm pool saturation. 2. Increase pool size. 3. Drain traffic.',
      serviceIds: [payments._id],
      incidentIds: [earlierSameCause._id],
      createdBy: author,
      updatedBy: author,
    });

    ids = {
      earlierSameCause: String(earlierSameCause._id),
      sameServiceDifferentCause: String(sameServiceDifferentCause._id),
      differentServiceMatchingText: String(differentServiceMatchingText._id),
      similarSymptoms: String(similarSymptoms._id),
      unrelated: String(unrelated._id),
      laterSameCause: String(laterSameCause._id),
      source: String(source._id),
      sourceWithoutCause: String(sourceWithoutCause._id),
      runbook: String(runbook._id),
    };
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

  it('returns deterministic, ranked, explainable matches and excludes the source', async () => {
    await seed();
    const first = await request(app)
      .get(`/api/v1/incidents/${ids.source}/similar`)
      .set(viewerAuth());
    const second = await request(app)
      .get(`/api/v1/incidents/${ids.source}/similar`)
      .set(viewerAuth());

    expect(first.status).toBe(200);
    expect(first.body.data).toEqual(second.body.data);
    expect(first.body.data.model).toMatchObject({
      version: 'intelligence-rules-v1',
      type: 'deterministic-rule-based',
      threshold: 15,
    });

    const { matches, sourceIncidentId, model } = first.body.data;
    expect(sourceIncidentId).toBe(ids.source);
    expect(matches.length).toBeGreaterThan(0);
    expect(matches.map((m) => m.incident.id)).not.toContain(ids.source);
    expect(matches.map((m) => m.incident.id)).not.toContain(ids.unrelated);

    // Sorted by descending score, then most recently resolved.
    for (let index = 1; index < matches.length; index += 1) {
      expect(matches[index - 1].score).toBeGreaterThanOrEqual(matches[index].score);
    }

    const top = matches[0];
    expect(top.incident.id).toBe(ids.earlierSameCause);
    expect(top.score).toBeGreaterThan(25);
    expect(top.factors).toHaveLength(6);
    expect(top.factors.map((f) => f.key)).toEqual([
      'sameService',
      'titleSimilarity',
      'descriptionOverlap',
      'symptomSimilarity',
      'rootCauseMatch',
      'severityCloseness',
    ]);
    const weightTotal = model.weights.reduce((sum, entry) => sum + entry.weight, 0);
    expect(weightTotal).toBeCloseTo(1, 10);
    for (const factor of top.factors) {
      expect(factor).toHaveProperty('weight');
      expect(factor).toHaveProperty('contribution');
      expect(typeof factor.explanation).toBe('string');
      expect(factor.explanation.length).toBeGreaterThan(0);
    }
    const contributionSum = top.factors.reduce((sum, factor) => sum + factor.contribution, 0);
    expect(Math.round(contributionSum * 1000) / 10).toBeCloseTo(top.score, 5);
  });

  it('includes same-service different-cause, cross-service text and symptom matches with correct factor values', async () => {
    await seed();
    const response = await request(app)
      .get(`/api/v1/incidents/${ids.source}/similar?limit=20`)
      .set(viewerAuth());
    const matches = response.body.data.matches;
    const byId = new Map(matches.map((match) => [match.incident.id, match]));

    const differentCause = byId.get(ids.sameServiceDifferentCause);
    expect(differentCause).toBeTruthy();
    const differentCauseFactors = Object.fromEntries(
      differentCause.factors.map((factor) => [factor.key, factor]),
    );
    expect(differentCauseFactors.sameService.value).toBe(1);
    expect(differentCauseFactors.rootCauseMatch.value).toBe(0);
    expect(topScore(matches, ids.earlierSameCause)).toBeGreaterThan(differentCause.score);

    const crossService = byId.get(ids.differentServiceMatchingText);
    expect(crossService).toBeTruthy();
    const crossFactors = Object.fromEntries(crossService.factors.map((factor) => [factor.key, factor]));
    expect(crossFactors.sameService.value).toBe(0);
    expect(crossFactors.titleSimilarity.value).toBeGreaterThan(0);
    expect(crossFactors.descriptionOverlap.value).toBeGreaterThan(0);

    const symptomMatch = byId.get(ids.similarSymptoms);
    expect(symptomMatch).toBeTruthy();
    const symptomFactors = Object.fromEntries(symptomMatch.factors.map((factor) => [factor.key, factor]));
    expect(symptomFactors.symptomSimilarity.value).toBe(1);
    expect(symptomFactors.rootCauseMatch.explanation).toContain('no confirmed root-cause category');
  });

  function topScore(matches, id) {
    return matches.find((match) => match.incident.id === id).score;
  }

  it('returns resolution details, corrective actions and linked runbooks for resolved matches', async () => {
    await seed();
    const response = await request(app)
      .get(`/api/v1/incidents/${ids.source}/similar`)
      .set(viewerAuth());
    const top = response.body.data.matches[0];
    expect(top.isResolved).toBe(true);
    expect(top.resolution.summary).toBe('Increased the database connection pool size.');
    expect(top.resolution.confirmedRootCause).toMatchObject({
      description: 'Database connection pool exhausted',
      category: 'Capacity',
    });
    expect(top.resolution.correctiveActions).toEqual([
      expect.objectContaining({
        description: 'Increase database connection pool size',
        status: 'Done',
      }),
    ]);
    expect(top.resolution.linkedRunbooks).toEqual([
      expect.objectContaining({
        id: ids.runbook,
        title: 'Recover checkout database connectivity',
        category: 'Database',
      }),
    ]);
  });

  it('flags a recurrence only for an earlier resolved incident on the same service with the same category', async () => {
    await seed();
    const response = await request(app)
      .get(`/api/v1/incidents/${ids.source}/similar`)
      .set(viewerAuth());
    const recurrence = response.body.data.recurrence;
    expect(recurrence.isRecurrence).toBe(true);
    expect(recurrence.reason).toBe('MATCH');
    expect(recurrence.matchedIncident.id).toBe(ids.earlierSameCause);
    expect(recurrence.matchedIncident.id).not.toBe(ids.laterSameCause);
    expect(recurrence.explanation).toContain('Capacity');

    const noPrior = await request(app)
      .get(`/api/v1/incidents/${ids.sameServiceDifferentCause}/similar`)
      .set(viewerAuth());
    expect(noPrior.body.data.recurrence).toMatchObject({
      isRecurrence: false,
      reason: 'NO_PRIOR_MATCH',
    });

    const wrongService = await request(app)
      .get(`/api/v1/incidents/${ids.differentServiceMatchingText}/similar`)
      .set(viewerAuth());
    expect(wrongService.body.data.recurrence).toMatchObject({ isRecurrence: false, reason: 'NO_PRIOR_MATCH' });
  });

  it('does not invent a root cause or recurrence when the current incident has no confirmed cause', async () => {
    await seed();
    const response = await request(app)
      .get(`/api/v1/incidents/${ids.sourceWithoutCause}/similar`)
      .set(viewerAuth());
    expect(response.status).toBe(200);
    const { recurrence, matches } = response.body.data;
    expect(recurrence).toMatchObject({ isRecurrence: false, reason: 'UNCONFIRMED_CAUSE' });
    expect(recurrence.matchedIncident).toBeNull();
    for (const match of matches) {
      const rootCauseFactor = match.factors.find((factor) => factor.key === 'rootCauseMatch');
      expect(rootCauseFactor.value).toBe(0);
    }
  });

  it('returns an explicit empty match list when nothing is similar', async () => {
    await seed();
    const response = await request(app)
      .get(`/api/v1/incidents/${ids.unrelated}/similar`)
      .set(viewerAuth());
    expect(response.status).toBe(200);
    expect(response.body.data.matches).toEqual([]);
    expect(response.body.data.recurrence.isRecurrence).toBe(false);
  });

  it('honours the limit and validates query, id and authentication', async () => {
    await seed();
    const limited = await request(app)
      .get(`/api/v1/incidents/${ids.source}/similar?limit=1`)
      .set(viewerAuth());
    expect(limited.status).toBe(200);
    expect(limited.body.data.matches).toHaveLength(1);

    const tooMany = await request(app)
      .get(`/api/v1/incidents/${ids.source}/similar?limit=21`)
      .set(viewerAuth());
    expect(tooMany.status).toBe(400);

    const badLimit = await request(app)
      .get(`/api/v1/incidents/${ids.source}/similar?limit=abc`)
      .set(viewerAuth());
    expect(badLimit.status).toBe(400);

    const extraQuery = await request(app)
      .get(`/api/v1/incidents/${ids.source}/similar?weights=1`)
      .set(viewerAuth());
    expect(extraQuery.status).toBe(400);

    const malformedId = await request(app)
      .get('/api/v1/incidents/not-an-id/similar')
      .set(viewerAuth());
    expect(malformedId.status).toBe(400);

    const missing = await request(app)
      .get('/api/v1/incidents/507f1f77bcf86cd799439011/similar')
      .set(viewerAuth());
    expect(missing.status).toBe(404);

    const anonymous = await request(app).get(`/api/v1/incidents/${ids.source}/similar`);
    expect(anonymous.status).toBe(401);
  });
});
