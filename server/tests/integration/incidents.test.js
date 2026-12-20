import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/env.js';
import {
  clearDatabase,
  connectTestDatabase,
  disconnectTestDatabase,
} from '../helpers/database.js';
import {
  createAdmin,
  createEngineer,
  createViewer,
  tokenFor,
} from '../helpers/factories.js';
import { Service } from '../../src/modules/services/service.model.js';
import { Incident } from '../../src/modules/incidents/incident.model.js';
import { IncidentEvent } from '../../src/modules/audit/incidentEvent.model.js';

async function createServiceFixture(ownerId, overrides = {}) {
  const name = overrides.name ?? 'Payments API';
  return Service.create({
    name,
    normalizedName: name.toLowerCase(),
    environment: overrides.environment ?? 'Production',
    ownerUserId: ownerId,
    criticality: overrides.criticality ?? 'High',
  });
}

async function createIncidentFixture(overrides = {}) {
  return Incident.create({
    title: overrides.title ?? 'Checkout requests fail with errors',
    description: overrides.description ?? 'Simulated elevated error responses on checkout',
    severity: overrides.severity ?? 'SEV2',
    status: overrides.status ?? 'Open',
    serviceId: overrides.serviceId,
    assigneeId: overrides.assigneeId ?? null,
    createdBy: overrides.createdBy,
    resolvedAt: overrides.resolvedAt ?? null,
    version: overrides.version ?? 1,
    confirmedRootCause: overrides.confirmedRootCause ?? null,
    resolutionSummary: overrides.resolutionSummary ?? null,
    createdAt: overrides.createdAt,
  });
}

describe('incident lifecycle, concurrency and audit history', () => {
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
    service = await createServiceFixture(admin.id);
  }

  async function postIncident(overrides = {}, actor = engineer) {
    return request(app)
      .post('/api/v1/incidents')
      .set('Authorization', `Bearer ${tokenFor(actor.user)}`)
      .send({
        title: 'Checkout requests fail with errors',
        description: 'Simulated elevated error responses on checkout',
        severity: 'SEV2',
        serviceId: String(service._id),
        ...overrides,
      });
  }

  afterEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  describe('creation and validation', () => {
    it('creates an incident as Open with version 1 and a CREATED event', async () => {
      await seed();
      const response = await postIncident({ assigneeId: engineer.id });
      expect(response.status).toBe(201);
      const incident = response.body.data.incident;
      expect(incident).toMatchObject({
        status: 'Open',
        version: 1,
        severity: 'SEV2',
        title: 'Checkout requests fail with errors',
        serviceId: String(service._id),
        assigneeId: engineer.id,
        dataOrigin: 'USER',
        resolvedAt: null,
        confirmedRootCause: null,
      });
      expect(incident.createdBy.id).toBe(engineer.id);
      expect(incident.createdAt).toBeTruthy();
      expect(incident.updatedAt).toBeTruthy();

      const events = await IncidentEvent.find({ incidentId: incident.id }).lean();
      expect(events).toHaveLength(1);
      expect(events[0]).toMatchObject({
        eventType: 'CREATED',
        field: 'status',
        oldValue: null,
        newValue: 'Open',
        version: 1,
      });
      expect(String(events[0].actorId)).toBe(engineer.id);
    });

    it('rejects invalid or incomplete create input with field details', async () => {
      await seed();
      const missing = await request(app)
        .post('/api/v1/incidents')
        .set('Authorization', `Bearer ${tokenFor(engineer.user)}`)
        .send({ severity: 'SEV2' });
      expect(missing.status).toBe(400);
      const fields = missing.body.error.details.map((d) => d.field);
      expect(fields).toEqual(expect.arrayContaining(['title', 'description', 'serviceId']));

      const badSeverity = await postIncident({ severity: 'SEV9' });
      expect(badSeverity.status).toBe(400);
      expect(badSeverity.body.error.details[0].field).toBe('severity');

      const shortTitle = await postIncident({ title: 'Oops' });
      expect(shortTitle.status).toBe(400);

      const unknownService = await postIncident({ serviceId: '507f1f77bcf86cd799439011' });
      expect(unknownService.status).toBe(400);
      expect(unknownService.body.error.details[0].field).toBe('serviceId');

      const malformedService = await postIncident({ serviceId: 'not-an-id' });
      expect(malformedService.status).toBe(400);
    });

    it('rejects assigning a Viewer or Admin and accepts an Engineer', async () => {
      await seed();
      const viewerAssignee = await postIncident({ assigneeId: viewer.id });
      expect(viewerAssignee.status).toBe(400);
      expect(viewerAssignee.body.error.details[0].field).toBe('assigneeId');

      const adminAssignee = await postIncident({ assigneeId: admin.id });
      expect(adminAssignee.status).toBe(400);

      const engineerAssignee = await postIncident({ assigneeId: engineer.id });
      expect(engineerAssignee.status).toBe(201);
    });

    it('rejects server-controlled fields instead of accepting mass assignment', async () => {
      await seed();
      const response = await postIncident({
        status: 'Resolved',
        version: 99,
        createdBy: admin.id,
        resolvedAt: new Date().toISOString(),
        dataOrigin: 'SIMULATED',
      });
      expect(response.status).toBe(400);
      expect(response.body.error.details.map((d) => d.field)).toEqual(
        expect.arrayContaining(['status', 'version', 'createdBy', 'resolvedAt', 'dataOrigin']),
      );
      expect(await Incident.countDocuments()).toBe(0);
    });

    it('enforces authentication and Engineer/Admin write roles', async () => {
      await seed();
      const anonymous = await request(app).post('/api/v1/incidents').send({});
      expect(anonymous.status).toBe(401);

      const viewerCreate = await postIncident({}, viewer);
      expect(viewerCreate.status).toBe(403);
      expect(viewerCreate.body.error.code).toBe('FORBIDDEN');

      const adminCreate = await postIncident({}, admin);
      expect(adminCreate.status).toBe(201);
    });
  });

  describe('editing and optimistic concurrency', () => {
    it('edits title, description, severity and assignee and records history', async () => {
      await seed();
      const created = await postIncident();
      const incidentId = created.body.data.incident.id;

      const updated = await request(app)
        .patch(`/api/v1/incidents/${incidentId}`)
        .set('Authorization', `Bearer ${tokenFor(engineer.user)}`)
        .send({
          expectedVersion: 1,
          title: 'Checkout requests fail after deploy',
          description: 'Updated simulated description',
          severity: 'SEV1',
          assigneeId: engineer.id,
        });
      expect(updated.status).toBe(200);
      expect(updated.body.data.incident).toMatchObject({
        title: 'Checkout requests fail after deploy',
        severity: 'SEV1',
        version: 2,
        assigneeId: engineer.id,
      });

      const events = await IncidentEvent.find({ incidentId })
        .sort({ occurredAt: 1, _id: 1 })
        .lean();
      const types = events.map((event) => `${event.eventType}:${event.field}`);
      expect(types).toEqual([
        'CREATED:status',
        'FIELD_UPDATED:title',
        'FIELD_UPDATED:description',
        'SEVERITY_CHANGED:severity',
        'ASSIGNEE_CHANGED:assigneeId',
      ]);
      const severityEvent = events.find((event) => event.eventType === 'SEVERITY_CHANGED');
      expect(severityEvent).toMatchObject({ oldValue: 'SEV2', newValue: 'SEV1', version: 2 });
      expect(String(severityEvent.actorId)).toBe(engineer.id);

      const cleared = await request(app)
        .patch(`/api/v1/incidents/${incidentId}`)
        .set('Authorization', `Bearer ${tokenFor(engineer.user)}`)
        .send({ expectedVersion: 2, assigneeId: null });
      expect(cleared.status).toBe(200);
      expect(cleared.body.data.incident.assigneeId).toBeNull();
      expect(cleared.body.data.incident.version).toBe(3);
    });

    it('rejects a stale version with 409 and writes nothing', async () => {
      await seed();
      const created = await postIncident();
      const incidentId = created.body.data.incident.id;
      const token = tokenFor(engineer.user);

      const first = await request(app)
        .patch(`/api/v1/incidents/${incidentId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ expectedVersion: 1, title: 'First concurrent update title' });
      expect(first.status).toBe(200);

      const second = await request(app)
        .patch(`/api/v1/incidents/${incidentId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ expectedVersion: 1, title: 'Second concurrent update title' });
      expect(second.status).toBe(409);
      expect(second.body.error.code).toBe('VERSION_CONFLICT');

      const stored = await Incident.findById(incidentId).lean();
      expect(stored.title).toBe('First concurrent update title');
      expect(stored.version).toBe(2);
      expect(await IncidentEvent.countDocuments({ incidentId })).toBe(2);
    });

    it('requires expectedVersion and an editable field, and denies Viewers', async () => {
      await seed();
      const created = await postIncident();
      const incidentId = created.body.data.incident.id;
      const token = tokenFor(engineer.user);

      const noVersion = await request(app)
        .patch(`/api/v1/incidents/${incidentId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Updated title without version' });
      expect(noVersion.status).toBe(400);
      expect(noVersion.body.error.details[0].field).toBe('expectedVersion');

      const noField = await request(app)
        .patch(`/api/v1/incidents/${incidentId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ expectedVersion: 1 });
      expect(noField.status).toBe(400);

      const viewerEdit = await request(app)
        .patch(`/api/v1/incidents/${incidentId}`)
        .set('Authorization', `Bearer ${tokenFor(viewer.user)}`)
        .send({ expectedVersion: 1, title: 'Viewer attempts an edit' });
      expect(viewerEdit.status).toBe(403);

      const assignViewer = await request(app)
        .patch(`/api/v1/incidents/${incidentId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ expectedVersion: 1, assigneeId: viewer.id });
      expect(assignViewer.status).toBe(400);

      const missing = await request(app)
        .patch('/api/v1/incidents/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${token}`)
        .send({ expectedVersion: 1, title: 'Missing incident update' });
      expect(missing.status).toBe(404);
    });
  });

  describe('lifecycle transitions and resolution gate', () => {
    async function transition(incidentId, actor, body) {
      return request(app)
        .post(`/api/v1/incidents/${incidentId}/transitions`)
        .set('Authorization', `Bearer ${tokenFor(actor.user)}`)
        .send(body);
    }

    it('follows the allowed chain and records each status change', async () => {
      await seed();
      const created = await postIncident();
      const id = created.body.data.incident.id;

      const investigating = await transition(id, engineer, { toStatus: 'Investigating', expectedVersion: 1 });
      expect(investigating.status).toBe(200);
      expect(investigating.body.data.incident.status).toBe('Investigating');
      expect(investigating.body.data.incident.version).toBe(2);

      const mitigated = await transition(id, engineer, { toStatus: 'Mitigated', expectedVersion: 2 });
      expect(mitigated.status).toBe(200);

      await Incident.updateOne(
        { _id: id },
        {
          confirmedRootCause: {
            description: 'Connection pool exhausted',
            category: 'Capacity',
            confirmedBy: engineer.user._id,
            confirmedAt: new Date(),
          },
          resolutionSummary: 'Pool size increased and traffic drained',
        },
      );

      const resolved = await transition(id, engineer, { toStatus: 'Resolved', expectedVersion: 3 });
      expect(resolved.status).toBe(200);
      const resolvedIncident = resolved.body.data.incident;
      expect(resolvedIncident.status).toBe('Resolved');
      expect(resolvedIncident.resolvedAt).toBeTruthy();
      expect(resolvedIncident.version).toBe(4);

      const closed = await transition(id, engineer, { toStatus: 'Closed', expectedVersion: 4 });
      expect(closed.status).toBe(200);
      expect(closed.body.data.incident.status).toBe('Closed');

      const events = await IncidentEvent.find({ incidentId: id }).sort({ occurredAt: 1, _id: 1 }).lean();
      const statusEvents = events.filter((event) => event.eventType === 'STATUS_CHANGED');
      expect(statusEvents.map((event) => `${event.oldValue}->${event.newValue}`)).toEqual([
        'Open->Investigating',
        'Investigating->Mitigated',
        'Mitigated->Resolved',
        'Resolved->Closed',
      ]);
      expect(statusEvents.map((event) => event.version)).toEqual([2, 3, 4, 5]);
    });

    it('rejects disallowed transitions without mutation', async () => {
      await seed();
      const created = await postIncident();
      const id = created.body.data.incident.id;

      const openToClosed = await transition(id, engineer, { toStatus: 'Closed', expectedVersion: 1 });
      expect(openToClosed.status).toBe(409);
      expect(openToClosed.body.error.code).toBe('INVALID_TRANSITION');
      expect(Array.isArray(openToClosed.body.error.details?.allowedTransitions)).toBe(true);

      const openToResolved = await transition(id, engineer, { toStatus: 'Resolved', expectedVersion: 1 });
      expect(openToResolved.status).toBe(409);

      const sameState = await transition(id, engineer, { toStatus: 'Open', expectedVersion: 1 });
      expect(sameState.status).toBe(409);

      const stored = await Incident.findById(id).lean();
      expect(stored.status).toBe('Open');
      expect(stored.version).toBe(1);
      expect(await IncidentEvent.countDocuments({ incidentId: id })).toBe(1);
    });

    it('applies the resolution gate atomically', async () => {
      await seed();
      const id = String(
        (
          await createIncidentFixture({
            serviceId: service._id,
            createdBy: engineer.user._id,
            status: 'Mitigated',
            version: 3,
          })
        )._id,
      );

      const noCause = await transition(id, engineer, { toStatus: 'Resolved', expectedVersion: 3 });
      expect(noCause.status).toBe(422);
      expect(noCause.body.error.code).toBe('RESOLUTION_GATE_FAILED');
      expect(noCause.body.error.details.map((d) => d.field)).toEqual([
        'confirmedRootCause',
        'resolutionSummary',
      ]);

      await Incident.updateOne(
        { _id: id },
        {
          confirmedRootCause: {
            description: 'Simulated pool exhaustion',
            category: 'Capacity',
            confirmedBy: engineer.user._id,
            confirmedAt: new Date(),
          },
        },
      );
      const noSummary = await transition(id, engineer, { toStatus: 'Resolved', expectedVersion: 3 });
      expect(noSummary.status).toBe(422);
      expect(noSummary.body.error.details.map((d) => d.field)).toEqual(['resolutionSummary']);

      const stored = await Incident.findById(id).lean();
      expect(stored.status).toBe('Mitigated');
      expect(stored.version).toBe(3);
      expect(await IncidentEvent.countDocuments({ incidentId: id })).toBe(0);

      await Incident.updateOne({ _id: id }, { resolutionSummary: 'Simulated capacity restored' });
      const resolved = await transition(id, engineer, { toStatus: 'Resolved', expectedVersion: 3 });
      expect(resolved.status).toBe(200);
      expect(resolved.body.data.incident.status).toBe('Resolved');
      expect(resolved.body.data.incident.version).toBe(4);
    });

    it('allows reopening from Resolved and Closed to Investigating and audits it', async () => {
      await seed();
      const resolvedId = String(
        (
          await createIncidentFixture({
            serviceId: service._id,
            createdBy: engineer.user._id,
            status: 'Resolved',
            version: 4,
            resolvedAt: new Date(),
          })
        )._id,
      );
      const reopened = await transition(resolvedId, engineer, { toStatus: 'Investigating', expectedVersion: 4 });
      expect(reopened.status).toBe(200);
      expect(reopened.body.data.incident.status).toBe('Investigating');
      expect(reopened.body.data.incident.version).toBe(5);

      const closedId = String(
        (
          await createIncidentFixture({
            serviceId: service._id,
            createdBy: engineer.user._id,
            status: 'Closed',
            version: 6,
            resolvedAt: new Date(),
          })
        )._id,
      );
      const closedReopen = await transition(closedId, engineer, { toStatus: 'Investigating', expectedVersion: 6 });
      expect(closedReopen.status).toBe(200);
      expect(closedReopen.body.data.incident.status).toBe('Investigating');

      const events = await IncidentEvent.find({ incidentId: closedId }).lean();
      expect(events).toHaveLength(1);
      expect(events[0]).toMatchObject({
        eventType: 'STATUS_CHANGED',
        oldValue: 'Closed',
        newValue: 'Investigating',
      });
    });

    it('rejects stale transition versions and Viewer transitions', async () => {
      await seed();
      const created = await postIncident();
      const id = created.body.data.incident.id;

      const stale = await transition(id, engineer, { toStatus: 'Investigating', expectedVersion: 7 });
      expect(stale.status).toBe(409);
      expect(stale.body.error.code).toBe('VERSION_CONFLICT');

      const viewerAttempt = await transition(id, viewer, { toStatus: 'Investigating', expectedVersion: 1 });
      expect(viewerAttempt.status).toBe(403);

      const badStatus = await transition(id, engineer, { toStatus: 'Archived', expectedVersion: 1 });
      expect(badStatus.status).toBe(400);
    });
  });

  describe('listing, search, filtering and history', () => {
    it('filters, searches and paginates incidents', async () => {
      await seed();
      const secondService = await createServiceFixture(admin.id, { name: 'Search API' });
      await createIncidentFixture({
        serviceId: service._id,
        createdBy: engineer.user._id,
        title: 'Database failover delay',
        severity: 'SEV1',
        status: 'Investigating',
        assigneeId: engineer.user._id,
      });
      await createIncidentFixture({
        serviceId: secondService._id,
        createdBy: engineer.user._id,
        title: 'Search index lag detected',
        severity: 'SEV3',
        status: 'Resolved',
        resolvedAt: new Date(),
      });
      await createIncidentFixture({
        serviceId: service._id,
        createdBy: engineer.user._id,
        title: 'Cache miss storm on checkout',
        severity: 'SEV2',
        status: 'Open',
      });

      const viewerToken = tokenFor(viewer.user);
      const byStatus = await request(app)
        .get('/api/v1/incidents?status=Investigating')
        .set('Authorization', `Bearer ${viewerToken}`);
      expect(byStatus.status).toBe(200);
      expect(byStatus.body.data.items).toHaveLength(1);
      expect(byStatus.body.data.items[0].title).toBe('Database failover delay');

      const bySeverity = await request(app)
        .get('/api/v1/incidents?severity=SEV2')
        .set('Authorization', `Bearer ${viewerToken}`);
      expect(bySeverity.body.data.items).toHaveLength(1);

      const byService = await request(app)
        .get(`/api/v1/incidents?serviceId=${secondService._id}`)
        .set('Authorization', `Bearer ${viewerToken}`);
      expect(byService.body.data.items.map((i) => i.title)).toEqual(['Search index lag detected']);

      const byAssignee = await request(app)
        .get(`/api/v1/incidents?assigneeId=${engineer.id}`)
        .set('Authorization', `Bearer ${viewerToken}`);
      expect(byAssignee.body.data.items).toHaveLength(1);

      const search = await request(app)
        .get('/api/v1/incidents?q=cache')
        .set('Authorization', `Bearer ${viewerToken}`);
      expect(search.body.data.items.map((i) => i.title)).toEqual(['Cache miss storm on checkout']);

      const injection = await request(app)
        .get('/api/v1/incidents?q[$ne]=nothing')
        .set('Authorization', `Bearer ${viewerToken}`);
      expect(injection.status).toBe(400);

      const regexPayload = await request(app)
        .get('/api/v1/incidents?q=.*')
        .set('Authorization', `Bearer ${viewerToken}`);
      expect(regexPayload.status).toBe(200);
      expect(regexPayload.body.data.items).toHaveLength(0);

      const page = await request(app)
        .get('/api/v1/incidents?limit=2&sort=createdAt&order=asc')
        .set('Authorization', `Bearer ${viewerToken}`);
      expect(page.body.data.items).toHaveLength(2);
      expect(page.body.meta).toMatchObject({ total: 3, page: 1, limit: 2, totalPages: 2 });

      const unbounded = await request(app)
        .get('/api/v1/incidents?limit=1000')
        .set('Authorization', `Bearer ${viewerToken}`);
      expect(unbounded.status).toBe(400);

      const badSort = await request(app)
        .get('/api/v1/incidents?sort=passwordHash')
        .set('Authorization', `Bearer ${viewerToken}`);
      expect(badSort.status).toBe(400);

      const badStatus = await request(app)
        .get('/api/v1/incidents?status=Archived')
        .set('Authorization', `Bearer ${viewerToken}`);
      expect(badStatus.status).toBe(400);
    });

    it('returns incident detail with investigation and a paginated event page', async () => {
      await seed();
      const id = String(
        (
          await createIncidentFixture({
            serviceId: service._id,
            createdBy: engineer.user._id,
          })
        )._id,
      );
      await IncidentEvent.create([
        {
          incidentId: id,
          actorId: engineer.user._id,
          eventType: 'CREATED',
          field: 'status',
          oldValue: null,
          newValue: 'Open',
          version: 1,
          occurredAt: new Date('2026-12-20T10:00:00.000Z'),
        },
        {
          incidentId: id,
          actorId: engineer.user._id,
          eventType: 'STATUS_CHANGED',
          field: 'status',
          oldValue: 'Open',
          newValue: 'Investigating',
          version: 2,
          occurredAt: new Date('2026-12-20T10:05:00.000Z'),
        },
      ]);

      const detail = await request(app)
        .get(`/api/v1/incidents/${id}`)
        .set('Authorization', `Bearer ${tokenFor(viewer.user)}`);
      expect(detail.status).toBe(200);
      expect(detail.body.data.incident).toMatchObject({ id, status: 'Open' });
      expect(detail.body.data.runbooks).toEqual([]);
      expect(detail.body.data.events).toHaveLength(2);
      expect(detail.body.data.events[0].eventType).toBe('CREATED');
      expect(detail.body.data.events[0].actor.name).toBe('Engineer User');
      expect(detail.body.meta.events).toMatchObject({ total: 2, page: 1, limit: 20 });

      const paged = await request(app)
        .get(`/api/v1/incidents/${id}?page=2&limit=1`)
        .set('Authorization', `Bearer ${tokenFor(viewer.user)}`);
      expect(paged.body.data.events).toHaveLength(1);
      expect(paged.body.data.events[0].eventType).toBe('STATUS_CHANGED');
    });

    it('reads immutable events in chronological order and has no event mutation route', async () => {
      await seed();
      const created = await postIncident();
      const id = created.body.data.incident.id;
      await request(app)
        .post(`/api/v1/incidents/${id}/transitions`)
        .set('Authorization', `Bearer ${tokenFor(engineer.user)}`)
        .send({ toStatus: 'Investigating', expectedVersion: 1 });

      const events = await request(app)
        .get(`/api/v1/incidents/${id}/events`)
        .set('Authorization', `Bearer ${tokenFor(viewer.user)}`);
      expect(events.status).toBe(200);
      expect(events.body.data.items.map((e) => e.eventType)).toEqual(['CREATED', 'STATUS_CHANGED']);
      expect(events.body.meta).toMatchObject({ total: 2, page: 1, limit: 20, totalPages: 1 });

      const eventId = events.body.data.items[0].id;
      for (const method of ['patch', 'put', 'delete']) {
        const agent = request(app);
        const attempt = await agent[method](`/api/v1/incidents/${id}/events/${eventId}`)
          .set('Authorization', `Bearer ${tokenFor(admin.user)}`)
          .send({ eventType: 'CREATED' });
        expect([404, 405]).toContain(attempt.status);
      }
      expect(await IncidentEvent.countDocuments({ incidentId: id })).toBe(2);

      const missing = await request(app)
        .get('/api/v1/incidents/507f1f77bcf86cd799439011/events')
        .set('Authorization', `Bearer ${tokenFor(viewer.user)}`);
      expect(missing.status).toBe(404);
    });

    it('shows related incidents on the service detail page', async () => {
      await seed();
      await postIncident({ title: 'Checkout requests fail with errors' });
      await postIncident({ title: 'Refund processing stalls', severity: 'SEV3' });

      const response = await request(app)
        .get(`/api/v1/services/${service._id}`)
        .set('Authorization', `Bearer ${tokenFor(viewer.user)}`);
      expect(response.status).toBe(200);
      expect(response.body.data.service.id).toBe(String(service._id));
      expect(response.body.data.incidents).toHaveLength(2);
      expect(response.body.meta).toMatchObject({ total: 2, page: 1, limit: 20 });
    });
  });
});
