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

const RUNBOOK_INPUT = {
  title: 'Recover checkout database connectivity',
  category: 'Database',
  instructions: '1. Confirm connection saturation. 2. Check pool configuration. 3. Apply recovery.',
};

describe('runbooks', () => {
  let app;
  let admin;
  let engineer;
  let viewer;
  let service;
  let secondService;
  let incident;

  beforeAll(async () => {
    ({ app } = createTestApp());
    await connectTestDatabase();
  });

  async function seed() {
    admin = await createAdmin();
    engineer = await createEngineer();
    viewer = await createViewer();
    service = await Service.create({
      name: 'Payments API',
      normalizedName: 'payments api',
      environment: 'Production',
      ownerUserId: admin.id,
      criticality: 'High',
    });
    secondService = await Service.create({
      name: 'Search API',
      normalizedName: 'search api',
      environment: 'Staging',
      ownerUserId: admin.id,
      criticality: 'Medium',
    });
    incident = await Incident.create({
      title: 'Checkout requests fail with errors',
      description: 'Simulated checkout errors',
      severity: 'SEV2',
      serviceId: service._id,
      createdBy: engineer.user._id,
    });
  }

  function engineerAuth() {
    return { Authorization: `Bearer ${tokenFor(engineer.user)}` };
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

  it('creates a runbook with validated, deduplicated links', async () => {
    await seed();
    const response = await request(app)
      .post('/api/v1/runbooks')
      .set(engineerAuth())
      .send({
        ...RUNBOOK_INPUT,
        serviceIds: [String(service._id), String(service._id), String(secondService._id)],
        incidentIds: [String(incident._id), String(incident._id)],
      });
    expect(response.status).toBe(201);
    const runbook = response.body.data.runbook;
    expect(runbook).toMatchObject({
      title: RUNBOOK_INPUT.title,
      category: 'Database',
      instructions: RUNBOOK_INPUT.instructions,
      dataOrigin: 'USER',
    });
    expect(runbook.serviceIds.map((s) => s.name)).toEqual(['Payments API', 'Search API']);
    expect(runbook.incidentIds).toHaveLength(1);
    expect(runbook.incidentIds[0]).toMatchObject({
      id: String(incident._id),
      title: 'Checkout requests fail with errors',
      status: 'Open',
      severity: 'SEV2',
    });
    expect(runbook.createdBy.id).toBe(engineer.id);
    expect(runbook.updatedBy.id).toBe(engineer.id);
  });

  it('validates required fields, categories and linked references', async () => {
    await seed();

    const missingInstructions = await request(app)
      .post('/api/v1/runbooks')
      .set(engineerAuth())
      .send({ title: 'Missing instructions', category: 'Database' });
    expect(missingInstructions.status).toBe(400);
    expect(missingInstructions.body.error.details[0].field).toBe('instructions');

    const missingTitle = await request(app)
      .post('/api/v1/runbooks')
      .set(engineerAuth())
      .send({ category: 'Database', instructions: 'Some steps' });
    expect(missingTitle.status).toBe(400);
    expect(missingTitle.body.error.details[0].field).toBe('title');

    const badCategory = await request(app)
      .post('/api/v1/runbooks')
      .set(engineerAuth())
      .send({ ...RUNBOOK_INPUT, category: 'General' });
    expect(badCategory.status).toBe(400);
    expect(badCategory.body.error.details[0].field).toBe('category');

    const badService = await request(app)
      .post('/api/v1/runbooks')
      .set(engineerAuth())
      .send({ ...RUNBOOK_INPUT, serviceIds: ['507f1f77bcf86cd799439011'] });
    expect(badService.status).toBe(400);
    expect(badService.body.error.details[0].field).toBe('serviceIds');

    const badIncident = await request(app)
      .post('/api/v1/runbooks')
      .set(engineerAuth())
      .send({ ...RUNBOOK_INPUT, incidentIds: ['507f1f77bcf86cd799439011'] });
    expect(badIncident.status).toBe(400);
    expect(badIncident.body.error.details[0].field).toBe('incidentIds');

    const unknownField = await request(app)
      .post('/api/v1/runbooks')
      .set(engineerAuth())
      .send({ ...RUNBOOK_INPUT, version: 2, createdBy: admin.id });
    expect(unknownField.status).toBe(400);

    expect(await Runbook.countDocuments()).toBe(0);
  });

  it('denies runbook writes to Viewers and anonymous users', async () => {
    await seed();
    const anonymous = await request(app).post('/api/v1/runbooks').send(RUNBOOK_INPUT);
    expect(anonymous.status).toBe(401);

    const viewerCreate = await request(app)
      .post('/api/v1/runbooks')
      .set(viewerAuth())
      .send(RUNBOOK_INPUT);
    expect(viewerCreate.status).toBe(403);

    const created = await request(app).post('/api/v1/runbooks').set(engineerAuth()).send(RUNBOOK_INPUT);
    const runbookId = created.body.data.runbook.id;

    const viewerUpdate = await request(app)
      .patch(`/api/v1/runbooks/${runbookId}`)
      .set(viewerAuth())
      .send({ title: 'Viewer rewrite' });
    expect(viewerUpdate.status).toBe(403);

    const viewerRead = await request(app)
      .get(`/api/v1/runbooks/${runbookId}`)
      .set(viewerAuth());
    expect(viewerRead.status).toBe(200);

    const engineerUpdate = await request(app)
      .patch(`/api/v1/runbooks/${runbookId}`)
      .set(engineerAuth())
      .send({ category: 'Recovery' });
    expect(engineerUpdate.status).toBe(200);
    expect(engineerUpdate.body.data.runbook.category).toBe('Recovery');
  });

  it('searches by text, category and service and paginates results', async () => {
    await seed();
    await Runbook.create([
      {
        title: 'Recover checkout database connectivity',
        category: 'Database',
        instructions: 'Confirm connection saturation and increase the pool.',
        serviceIds: [service._id],
        incidentIds: [incident._id],
        createdBy: engineer.user._id,
        updatedBy: engineer.user._id,
      },
      {
        title: 'Roll back a failed deployment',
        category: 'Deployment',
        instructions: 'Revert to the previous release tag and verify health checks.',
        serviceIds: [secondService._id],
        createdBy: engineer.user._id,
        updatedBy: engineer.user._id,
      },
      {
        title: 'Rotate API credentials',
        category: 'Security',
        instructions: 'Rotate the secret and restart the service.',
        serviceIds: [service._id],
        createdBy: engineer.user._id,
        updatedBy: engineer.user._id,
      },
    ]);

    const byTitle = await request(app)
      .get('/api/v1/runbooks?q=roll%20back')
      .set(viewerAuth());
    expect(byTitle.status).toBe(200);
    expect(byTitle.body.data.items.map((r) => r.title)).toEqual(['Roll back a failed deployment']);

    const byInstructions = await request(app)
      .get('/api/v1/runbooks?q=previous%20release')
      .set(viewerAuth());
    expect(byInstructions.body.data.items).toHaveLength(1);

    const byCategory = await request(app)
      .get('/api/v1/runbooks?category=Security')
      .set(viewerAuth());
    expect(byCategory.body.data.items.map((r) => r.title)).toEqual(['Rotate API credentials']);

    const byService = await request(app)
      .get(`/api/v1/runbooks?serviceId=${secondService._id}`)
      .set(viewerAuth());
    expect(byService.body.data.items.map((r) => r.title)).toEqual(['Roll back a failed deployment']);

    const byIncident = await request(app)
      .get(`/api/v1/runbooks?incidentId=${incident._id}`)
      .set(viewerAuth());
    expect(byIncident.body.data.items).toHaveLength(1);

    const page = await request(app)
      .get('/api/v1/runbooks?limit=2')
      .set(viewerAuth());
    expect(page.body.data.items).toHaveLength(2);
    expect(page.body.meta).toMatchObject({ total: 3, page: 1, limit: 2, totalPages: 2 });

    const regexPayload = await request(app)
      .get('/api/v1/runbooks?q=.*')
      .set(viewerAuth());
    expect(regexPayload.status).toBe(200);
    expect(regexPayload.body.data.items).toHaveLength(0);

    const badCategory = await request(app)
      .get('/api/v1/runbooks?category=Random')
      .set(viewerAuth());
    expect(badCategory.status).toBe(400);

    const unbounded = await request(app)
      .get('/api/v1/runbooks?limit=1000')
      .set(viewerAuth());
    expect(unbounded.status).toBe(400);
  });

  it('updates links, rejects invalid links and returns 404 for unknown runbooks', async () => {
    await seed();
    const created = await request(app).post('/api/v1/runbooks').set(engineerAuth()).send(RUNBOOK_INPUT);
    const runbookId = created.body.data.runbook.id;

    const updated = await request(app)
      .patch(`/api/v1/runbooks/${runbookId}`)
      .set(engineerAuth())
      .send({
        title: 'Updated runbook title',
        serviceIds: [String(secondService._id)],
        incidentIds: [String(incident._id)],
      });
    expect(updated.status).toBe(200);
    expect(updated.body.data.runbook.title).toBe('Updated runbook title');
    expect(updated.body.data.runbook.serviceIds.map((s) => s.name)).toEqual(['Search API']);
    expect(updated.body.data.runbook.incidentIds).toHaveLength(1);

    const badLink = await request(app)
      .patch(`/api/v1/runbooks/${runbookId}`)
      .set(engineerAuth())
      .send({ serviceIds: ['507f1f77bcf86cd799439011'] });
    expect(badLink.status).toBe(400);

    const badId = await request(app)
      .get('/api/v1/runbooks/not-an-id')
      .set(viewerAuth());
    expect(badId.status).toBe(400);

    const missing = await request(app)
      .get('/api/v1/runbooks/507f1f77bcf86cd799439011')
      .set(viewerAuth());
    expect(missing.status).toBe(404);
  });

  it('shows linked runbooks on the incident detail', async () => {
    await seed();
    const created = await request(app)
      .post('/api/v1/runbooks')
      .set(engineerAuth())
      .send({ ...RUNBOOK_INPUT, incidentIds: [String(incident._id)] });
    const runbookId = created.body.data.runbook.id;

    const detail = await request(app)
      .get(`/api/v1/incidents/${incident._id}`)
      .set(viewerAuth());
    expect(detail.status).toBe(200);
    expect(detail.body.data.runbooks).toEqual([
      expect.objectContaining({
        id: runbookId,
        title: RUNBOOK_INPUT.title,
        category: 'Database',
      }),
    ]);
  });
});
