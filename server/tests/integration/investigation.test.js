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
import { IncidentEvent } from '../../src/modules/audit/incidentEvent.model.js';

describe('investigation workflows', () => {
  let app;
  let admin;
  let engineer;
  let viewer;
  let service;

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
  }

  async function createIncident() {
    const response = await request(app)
      .post('/api/v1/incidents')
      .set('Authorization', `Bearer ${tokenFor(engineer.user)}`)
      .send({
        title: 'Checkout requests fail with errors',
        description: 'Simulated elevated error responses on checkout',
        severity: 'SEV2',
        serviceId: String(service._id),
      });
    expect(response.status).toBe(201);
    return response.body.data.incident;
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

  describe('timeline', () => {
    it('appends an attributed timeline entry and records an investigation event', async () => {
      await seed();
      const incident = await createIncident();

      const response = await request(app)
        .post(`/api/v1/incidents/${incident.id}/timeline`)
        .set(engineerAuth())
        .send({ body: 'Checked connection pool metrics', expectedVersion: 1 });
      expect(response.status).toBe(201);
      const updated = response.body.data.incident;
      expect(updated.version).toBe(2);
      expect(updated.timeline).toHaveLength(1);
      expect(updated.timeline[0]).toMatchObject({ body: 'Checked connection pool metrics' });
      expect(updated.timeline[0].author.name).toBe('Engineer User');
      expect(updated.timeline[0].createdAt).toBeTruthy();

      const events = await IncidentEvent.find({ incidentId: incident.id }).sort({ version: 1 }).lean();
      expect(events.map((e) => e.eventType)).toEqual(['CREATED', 'INVESTIGATION_UPDATED']);
      expect(events[1]).toMatchObject({ field: 'timeline', newValue: 'Checked connection pool metrics' });

      const second = await request(app)
        .post(`/api/v1/incidents/${incident.id}/timeline`)
        .set(engineerAuth())
        .send({ body: 'Applied pool size increase' });
      expect(second.status).toBe(201);
      expect(second.body.data.incident.timeline.map((t) => t.body)).toEqual([
        'Checked connection pool metrics',
        'Applied pool size increase',
      ]);
      expect(second.body.data.incident.version).toBe(3);
    });

    it('keeps timeline append-only and rejects Viewers', async () => {
      await seed();
      const incident = await createIncident();
      const appended = await request(app)
        .post(`/api/v1/incidents/${incident.id}/timeline`)
        .set(engineerAuth())
        .send({ body: 'Initial note' });
      const entryId = appended.body.data.incident.timeline[0].id;

      const viewerAttempt = await request(app)
        .post(`/api/v1/incidents/${incident.id}/timeline`)
        .set(viewerAuth())
        .send({ body: 'Viewer note' });
      expect(viewerAttempt.status).toBe(403);

      for (const method of ['patch', 'delete']) {
        const agent = request(app);
        const attempt = await agent[method](`/api/v1/incidents/${incident.id}/timeline`)
          .set(engineerAuth())
          .send({ body: 'Rewrite history' });
        expect([404, 405]).toContain(attempt.status);
      }
      const entryAttempt = await request(app)
        .patch(`/api/v1/incidents/${incident.id}/timeline/${entryId}`)
        .set(engineerAuth())
        .send({ body: 'Rewrite history' });
      expect(entryAttempt.status).toBe(404);

      const stored = await Incident.findById(incident.id).lean();
      expect(stored.timeline).toHaveLength(1);
      expect(stored.timeline[0].body).toBe('Initial note');
    });

    it('rejects blank notes, stale versions and malformed ids', async () => {
      await seed();
      const incident = await createIncident();

      const blank = await request(app)
        .post(`/api/v1/incidents/${incident.id}/timeline`)
        .set(engineerAuth())
        .send({ body: '   ' });
      expect(blank.status).toBe(400);
      expect(blank.body.error.details[0].field).toBe('body');

      const stale = await request(app)
        .post(`/api/v1/incidents/${incident.id}/timeline`)
        .set(engineerAuth())
        .send({ body: 'Stale note', expectedVersion: 5 });
      expect(stale.status).toBe(409);
      expect(stale.body.error.code).toBe('VERSION_CONFLICT');

      const missing = await request(app)
        .post('/api/v1/incidents/507f1f77bcf86cd799439011/timeline')
        .set(engineerAuth())
        .send({ body: 'Missing incident note' });
      expect(missing.status).toBe(404);

      const malformed = await request(app)
        .post('/api/v1/incidents/not-an-id/timeline')
        .set(engineerAuth())
        .send({ body: 'Malformed incident note' });
      expect(malformed.status).toBe(400);
    });
  });

  describe('symptoms, impact and root causes', () => {
    it('updates symptoms and impact', async () => {
      await seed();
      const incident = await createIncident();

      const response = await request(app)
        .patch(`/api/v1/incidents/${incident.id}/investigation`)
        .set(engineerAuth())
        .send({
          symptoms: ['HTTP 5xx spike', 'p99 latency increase'],
          impact: 'Simulated checkout disruption',
          expectedVersion: 1,
        });
      expect(response.status).toBe(200);
      expect(response.body.data.incident).toMatchObject({
        symptoms: ['HTTP 5xx spike', 'p99 latency increase'],
        impact: 'Simulated checkout disruption',
        version: 2,
      });

      const detail = await request(app)
        .get(`/api/v1/incidents/${incident.id}`)
        .set(viewerAuth());
      expect(detail.body.data.incident.symptoms).toHaveLength(2);
      expect(detail.body.data.incident.impact).toBe('Simulated checkout disruption');

      const events = await IncidentEvent.find({ incidentId: incident.id }).lean();
      expect(events.filter((e) => e.field === 'symptoms')).toHaveLength(1);
      expect(events.filter((e) => e.field === 'impact')).toHaveLength(1);

      const viewerAttempt = await request(app)
        .patch(`/api/v1/incidents/${incident.id}/investigation`)
        .set(viewerAuth())
        .send({ impact: 'Viewer rewrite' });
      expect(viewerAttempt.status).toBe(403);
    });

    it('validates investigation input bounds and unknown fields', async () => {
      await seed();
      const incident = await createIncident();
      const url = `/api/v1/incidents/${incident.id}/investigation`;

      const tooMany = await request(app)
        .patch(url)
        .set(engineerAuth())
        .send({ symptoms: Array.from({ length: 31 }, (_, i) => `Symptom ${i}`) });
      expect(tooMany.status).toBe(400);

      const blankSymptom = await request(app)
        .patch(url)
        .set(engineerAuth())
        .send({ symptoms: ['   '] });
      expect(blankSymptom.status).toBe(400);

      const unknownField = await request(app)
        .patch(url)
        .set(engineerAuth())
        .send({ impact: 'Valid impact', symptoms: ['ok'], confirmedRootCause: { description: 'x' } });
      expect(unknownField.status).toBe(400);

      const emptyBody = await request(app).patch(url).set(engineerAuth()).send({});
      expect(emptyBody.status).toBe(400);

      const stale = await request(app)
        .patch(url)
        .set(engineerAuth())
        .send({ impact: 'Stale impact', expectedVersion: 9 });
      expect(stale.status).toBe(409);

      const stored = await Incident.findById(incident.id).lean();
      expect(stored.version).toBe(1);
      expect(stored.symptoms).toEqual([]);
    });

    it('accepts multiple suspected causes and one confirmed cause', async () => {
      await seed();
      const incident = await createIncident();

      for (const description of ['Database connection exhaustion', 'Bad deploy config']) {
        const response = await request(app)
          .post(`/api/v1/incidents/${incident.id}/suspected-causes`)
          .set(engineerAuth())
          .send({ description });
        expect(response.status).toBe(201);
      }
      const detail = await request(app)
        .get(`/api/v1/incidents/${incident.id}`)
        .set(viewerAuth());
      expect(detail.body.data.incident.suspectedRootCauses).toHaveLength(2);
      expect(detail.body.data.incident.confirmedRootCause).toBeNull();

      const badCategory = await request(app)
        .put(`/api/v1/incidents/${incident.id}/confirmed-cause`)
        .set(engineerAuth())
        .send({ description: 'Pool exhausted', category: 'Cosmic Rays', resolutionSummary: 'Fixed' });
      expect(badCategory.status).toBe(400);

      const confirmed = await request(app)
        .put(`/api/v1/incidents/${incident.id}/confirmed-cause`)
        .set(engineerAuth())
        .send({
          description: 'Database connection pool exhaustion',
          category: 'Capacity',
          resolutionSummary: 'Pool size increased and traffic drained',
        });
      expect(confirmed.status).toBe(200);
      expect(confirmed.body.data.incident.confirmedRootCause).toMatchObject({
        description: 'Database connection pool exhaustion',
        category: 'Capacity',
      });
      expect(confirmed.body.data.incident.confirmedRootCause.confirmedBy.name).toBe('Engineer User');
      expect(confirmed.body.data.incident.resolutionSummary).toBe(
        'Pool size increased and traffic drained',
      );

      const secondConfirmed = await request(app)
        .put(`/api/v1/incidents/${incident.id}/confirmed-cause`)
        .set(engineerAuth())
        .send({ description: 'Another cause', category: 'Network', resolutionSummary: 'Other fix' });
      expect(secondConfirmed.status).toBe(409);
      expect(secondConfirmed.body.error.code).toBe('CONFIRMED_CAUSE_EXISTS');

      const events = await IncidentEvent.find({ incidentId: incident.id }).lean();
      expect(events.some((e) => e.eventType === 'ROOT_CAUSE_CONFIRMED')).toBe(true);

      const viewerAttempt = await request(app)
        .post(`/api/v1/incidents/${incident.id}/suspected-causes`)
        .set(viewerAuth())
        .send({ description: 'Viewer suspected cause' });
      expect(viewerAttempt.status).toBe(403);
    });
  });

  describe('action items', () => {
    it('adds corrective and preventive actions and updates their status', async () => {
      await seed();
      const incident = await createIncident();

      const corrective = await request(app)
        .post(`/api/v1/incidents/${incident.id}/actions`)
        .set(engineerAuth())
        .send({ description: 'Increase database pool size', type: 'Corrective', ownerId: engineer.id });
      expect(corrective.status).toBe(201);

      const preventive = await request(app)
        .post(`/api/v1/incidents/${incident.id}/actions`)
        .set(engineerAuth())
        .send({ description: 'Add pool saturation alert review', type: 'Preventive' });
      expect(preventive.status).toBe(201);

      let actions = preventive.body.data.incident.actions;
      expect(actions).toHaveLength(2);
      expect(actions.map((a) => a.type)).toEqual(['Corrective', 'Preventive']);
      expect(actions.every((a) => a.status === 'Open')).toBe(true);
      expect(actions[0].owner.name).toBe('Engineer User');

      const updated = await request(app)
        .patch(`/api/v1/incidents/${incident.id}/actions/${actions[0].id}`)
        .set(engineerAuth())
        .send({ status: 'Done' });
      expect(updated.status).toBe(200);
      actions = updated.body.data.incident.actions;
      expect(actions[0].status).toBe('Done');
      expect(actions[0].updatedAt).toBeTruthy();

      const events = await IncidentEvent.find({ incidentId: incident.id, field: 'actions' }).lean();
      expect(events).toHaveLength(3);
      expect(events[2]).toMatchObject({
        oldValue: { actionId: actions[0].id, status: 'Open' },
        newValue: { actionId: actions[0].id, status: 'Done' },
      });
    });

    it('rejects invalid action input, unknown owners and missing actions', async () => {
      await seed();
      const incident = await createIncident();
      const url = `/api/v1/incidents/${incident.id}/actions`;

      const badType = await request(app)
        .post(url)
        .set(engineerAuth())
        .send({ description: 'Bad type', type: 'Mitigating' });
      expect(badType.status).toBe(400);

      const unknownOwner = await request(app)
        .post(url)
        .set(engineerAuth())
        .send({ description: 'Unknown owner', type: 'Corrective', ownerId: '507f1f77bcf86cd799439011' });
      expect(unknownOwner.status).toBe(400);
      expect(unknownOwner.body.error.details[0].field).toBe('ownerId');

      const created = await request(app)
        .post(url)
        .set(engineerAuth())
        .send({ description: 'Valid action', type: 'Corrective' });
      const actionId = created.body.data.incident.actions[0].id;

      const missingAction = await request(app)
        .patch(`${url}/507f1f77bcf86cd799439011`)
        .set(engineerAuth())
        .send({ status: 'Done' });
      expect(missingAction.status).toBe(404);

      const badStatus = await request(app)
        .patch(`${url}/${actionId}`)
        .set(engineerAuth())
        .send({ status: 'Cancelled' });
      expect(badStatus.status).toBe(400);

      const viewerAttempt = await request(app)
        .patch(`${url}/${actionId}`)
        .set(viewerAuth())
        .send({ status: 'Done' });
      expect(viewerAttempt.status).toBe(403);
    });
  });
});
