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

const SERVICE_INPUT = {
  name: 'Payments API',
  description: 'Simulated payment service',
  environment: 'Production',
  criticality: 'High',
};

describe('service registry', () => {
  let app;
  let admin;
  let engineer;
  let viewer;
  let adminToken;

  beforeAll(async () => {
    ({ app } = createTestApp());
    await connectTestDatabase();
  });

  async function seedActors() {
    admin = await createAdmin();
    engineer = await createEngineer();
    viewer = await createViewer();
    adminToken = tokenFor(admin.user);
  }

  afterEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  it('requires authentication to read services', async () => {
    const response = await request(app).get('/api/v1/services');
    expect(response.status).toBe(401);
  });

  it('lets an Admin create a service and applies labelled health defaults', async () => {
    await seedActors();
    const response = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...SERVICE_INPUT, ownerUserId: admin.id });
    expect(response.status).toBe(201);
    expect(response.body.data.service).toMatchObject({
      name: 'Payments API',
      environment: 'Production',
      criticality: 'High',
      ownerUserId: admin.id,
      healthStatus: 'Unknown',
      healthSource: 'Manual',
      dataOrigin: 'USER',
    });
    expect(response.body.data.service.owner.name).toBe('Admin User');
  });

  it('rejects service writes from Engineers (temporary OI-12 policy) and Viewers', async () => {
    await seedActors();
    for (const actor of [engineer, viewer]) {
      const response = await request(app)
        .post('/api/v1/services')
        .set('Authorization', `Bearer ${tokenFor(actor.user)}`)
        .send({ ...SERVICE_INPUT, ownerUserId: actor.id });
      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    }
    expect(await Service.countDocuments()).toBe(0);
  });

  it('rejects a duplicate normalized service name with 409', async () => {
    await seedActors();
    await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...SERVICE_INPUT, ownerUserId: admin.id });
    const duplicate = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...SERVICE_INPUT, name: '  payments   api ', ownerUserId: admin.id });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe('DUPLICATE_RESOURCE');
    expect(await Service.countDocuments()).toBe(1);
  });

  it('validates enums, owner reference and unknown fields', async () => {
    await seedActors();
    const token = adminToken;

    const badEnv = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...SERVICE_INPUT, environment: 'QA', ownerUserId: admin.id });
    expect(badEnv.status).toBe(400);
    expect(badEnv.body.error.details[0].field).toBe('environment');

    const badCriticality = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...SERVICE_INPUT, criticality: 'Urgent', ownerUserId: admin.id });
    expect(badCriticality.status).toBe(400);

    const badOwner = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...SERVICE_INPUT, ownerUserId: '507f1f77bcf86cd799439011' });
    expect(badOwner.status).toBe(400);
    expect(badOwner.body.error.details[0].field).toBe('ownerUserId');

    const extraField = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...SERVICE_INPUT, ownerUserId: admin.id, healthSource: 'Automatic' });
    expect(extraField.status).toBe(400);

    const onlyStatus = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...SERVICE_INPUT, ownerUserId: admin.id, healthStatus: 'Healthy' });
    expect(onlyStatus.status).toBe(400);
    expect(onlyStatus.body.error.details[0].field).toBe('healthSource');
  });

  it('lists services with filters and bounded pagination', async () => {
    await seedActors();
    await Service.create([
      { name: 'Payments API', normalizedName: 'payments api', environment: 'Production', ownerUserId: admin.id, criticality: 'High' },
      { name: 'Search API', normalizedName: 'search api', environment: 'Staging', ownerUserId: admin.id, criticality: 'Medium' },
      { name: 'Auth API', normalizedName: 'auth api', environment: 'Production', ownerUserId: admin.id, criticality: 'Critical' },
    ]);

    const viewerToken = tokenFor(viewer.user);
    const production = await request(app)
      .get('/api/v1/services?environment=Production&limit=1')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(production.status).toBe(200);
    expect(production.body.data.items).toHaveLength(1);
    expect(production.body.meta).toMatchObject({ total: 2, page: 1, limit: 1, totalPages: 2 });

    const search = await request(app)
      .get('/api/v1/services?q=search')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(search.body.data.items.map((s) => s.name)).toEqual(['Search API']);

    const unbounded = await request(app)
      .get('/api/v1/services?limit=1000')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(unbounded.status).toBe(400);
    expect(unbounded.body.error.details[0].field).toBe('limit');
  });

  it('reads one service, updates it and labels manual or simulated health', async () => {
    await seedActors();
    const created = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...SERVICE_INPUT, ownerUserId: admin.id });
    const serviceId = created.body.data.service.id;
    const viewerToken = tokenFor(viewer.user);

    const detail = await request(app)
      .get(`/api/v1/services/${serviceId}`)
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data.service.id).toBe(serviceId);

    const update = await request(app)
      .patch(`/api/v1/services/${serviceId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ criticality: 'Critical', description: 'Updated description' });
    expect(update.status).toBe(200);
    expect(update.body.data.service).toMatchObject({
      criticality: 'Critical',
      description: 'Updated description',
    });

    const engineerUpdate = await request(app)
      .patch(`/api/v1/services/${serviceId}`)
      .set('Authorization', `Bearer ${tokenFor(engineer.user)}`)
      .send({ criticality: 'Low' });
    expect(engineerUpdate.status).toBe(403);

    const health = await request(app)
      .patch(`/api/v1/services/${serviceId}/health`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ healthStatus: 'Degraded', healthSource: 'Simulated' });
    expect(health.status).toBe(200);
    expect(health.body.data.service).toMatchObject({
      healthStatus: 'Degraded',
      healthSource: 'Simulated',
    });

    const badHealth = await request(app)
      .patch(`/api/v1/services/${serviceId}/health`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ healthStatus: 'Degraded' });
    expect(badHealth.status).toBe(400);

    const missing = await request(app)
      .get('/api/v1/services/507f1f77bcf86cd799439011')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(missing.status).toBe(404);

    const malformed = await request(app)
      .get('/api/v1/services/not-an-id')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(malformed.status).toBe(400);
  });
});
