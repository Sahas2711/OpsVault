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
import { Review } from '../../src/modules/reviews/review.model.js';

const REVIEW_INPUT = {
  summary: 'Simulated review summary of the checkout outage.',
  rootCause: 'Connection pool exhaustion',
  impactAssessment: 'Simulated checkout errors for about one hour.',
  resolutionDetails: 'Pool capacity restored and traffic drained.',
  lessonsLearned: 'Add pool saturation visibility to the dashboard.',
};

describe('post-incident reviews (stretch)', () => {
  let app;
  let admin;
  let engineer;
  let viewer;
  let service;
  let openIncident;
  let resolvedIncident;
  let closedIncident;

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
    const author = engineer.user._id;
    const base = {
      description: 'Simulated incident for review tests',
      severity: 'SEV2',
      serviceId: service._id,
      createdBy: author,
    };
    openIncident = await Incident.create({
      ...base,
      title: 'Open simulated incident',
      status: 'Open',
    });
    resolvedIncident = await Incident.create({
      ...base,
      title: 'Resolved simulated incident',
      status: 'Resolved',
      resolvedAt: new Date(),
    });
    closedIncident = await Incident.create({
      ...base,
      title: 'Closed simulated incident',
      status: 'Closed',
      resolvedAt: new Date(),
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

  it('rejects a review for an Open incident with 422', async () => {
    await seed();
    const response = await request(app)
      .post(`/api/v1/incidents/${openIncident._id}/review`)
      .set(engineerAuth())
      .send(REVIEW_INPUT);
    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('INCIDENT_NOT_REVIEWABLE');
    expect(await Review.countDocuments()).toBe(0);
  });

  it('creates one review for a Resolved or Closed incident and rejects duplicates', async () => {
    await seed();
    const created = await request(app)
      .post(`/api/v1/incidents/${resolvedIncident._id}/review`)
      .set(engineerAuth())
      .send(REVIEW_INPUT);
    expect(created.status).toBe(201);
    const review = created.body.data.review;
    expect(review).toMatchObject({
      incidentId: String(resolvedIncident._id),
      summary: REVIEW_INPUT.summary,
      rootCause: REVIEW_INPUT.rootCause,
      impactAssessment: REVIEW_INPUT.impactAssessment,
      resolutionDetails: REVIEW_INPUT.resolutionDetails,
      lessonsLearned: REVIEW_INPUT.lessonsLearned,
      actions: [],
    });
    expect(review.createdBy.id).toBe(engineer.id);

    const duplicate = await request(app)
      .post(`/api/v1/incidents/${resolvedIncident._id}/review`)
      .set(engineerAuth())
      .send(REVIEW_INPUT);
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe('REVIEW_ALREADY_EXISTS');

    const closed = await request(app)
      .post(`/api/v1/incidents/${closedIncident._id}/review`)
      .set(engineerAuth())
      .send(REVIEW_INPUT);
    expect(closed.status).toBe(201);
    expect(await Review.countDocuments()).toBe(2);
  });

  it('validates review input and merge-assignment fields', async () => {
    await seed();
    const missing = await request(app)
      .post(`/api/v1/incidents/${resolvedIncident._id}/review`)
      .set(engineerAuth())
      .send({ summary: 'Only a summary' });
    expect(missing.status).toBe(400);
    expect(missing.body.error.details.map((d) => d.field)).toEqual(
      expect.arrayContaining(['rootCause', 'impactAssessment', 'resolutionDetails', 'lessonsLearned']),
    );

    const blank = await request(app)
      .post(`/api/v1/incidents/${resolvedIncident._id}/review`)
      .set(engineerAuth())
      .send({ ...REVIEW_INPUT, lessonsLearned: '   ' });
    expect(blank.status).toBe(400);

    const extra = await request(app)
      .post(`/api/v1/incidents/${resolvedIncident._id}/review`)
      .set(engineerAuth())
      .send({ ...REVIEW_INPUT, createdBy: admin.id });
    expect(extra.status).toBe(400);
  });

  it('reads the explicit not-created state and returns 404 for unknown incidents', async () => {
    await seed();
    const none = await request(app)
      .get(`/api/v1/incidents/${resolvedIncident._id}/review`)
      .set(viewerAuth());
    expect(none.status).toBe(200);
    expect(none.body.data.review).toBeNull();

    const missing = await request(app)
      .get('/api/v1/incidents/507f1f77bcf86cd799439011/review')
      .set(viewerAuth());
    expect(missing.status).toBe(404);

    const malformed = await request(app)
      .get('/api/v1/incidents/not-an-id/review')
      .set(viewerAuth());
    expect(malformed.status).toBe(400);

    const anonymous = await request(app).get(`/api/v1/incidents/${resolvedIncident._id}/review`);
    expect(anonymous.status).toBe(401);
  });

  it('denies review writes to Viewers and allows Engineer updates', async () => {
    await seed();
    const viewerCreate = await request(app)
      .post(`/api/v1/incidents/${resolvedIncident._id}/review`)
      .set(viewerAuth())
      .send(REVIEW_INPUT);
    expect(viewerCreate.status).toBe(403);

    const created = await request(app)
      .post(`/api/v1/incidents/${resolvedIncident._id}/review`)
      .set(engineerAuth())
      .send(REVIEW_INPUT);
    const reviewId = created.body.data.review.id;

    const viewerUpdate = await request(app)
      .patch(`/api/v1/reviews/${reviewId}`)
      .set(viewerAuth())
      .send({ lessonsLearned: 'Viewer rewrite' });
    expect(viewerUpdate.status).toBe(403);

    const update = await request(app)
      .patch(`/api/v1/reviews/${reviewId}`)
      .set(engineerAuth())
      .send({ lessonsLearned: 'Updated simulated lesson.' });
    expect(update.status).toBe(200);
    expect(update.body.data.review.lessonsLearned).toBe('Updated simulated lesson.');

    const emptyUpdate = await request(app)
      .patch(`/api/v1/reviews/${reviewId}`)
      .set(engineerAuth())
      .send({});
    expect(emptyUpdate.status).toBe(400);

    const read = await request(app)
      .get(`/api/v1/incidents/${resolvedIncident._id}/review`)
      .set(viewerAuth());
    expect(read.body.data.review.lessonsLearned).toBe('Updated simulated lesson.');

    const missing = await request(app)
      .patch('/api/v1/reviews/507f1f77bcf86cd799439011')
      .set(engineerAuth())
      .send({ lessonsLearned: 'Missing review' });
    expect(missing.status).toBe(404);
  });

  it('adds follow-up actions and updates their completion status', async () => {
    await seed();
    const created = await request(app)
      .post(`/api/v1/incidents/${resolvedIncident._id}/review`)
      .set(engineerAuth())
      .send(REVIEW_INPUT);
    const reviewId = created.body.data.review.id;

    const added = await request(app)
      .post(`/api/v1/reviews/${reviewId}/actions`)
      .set(engineerAuth())
      .send({ description: 'Add pool saturation metric review', ownerId: engineer.id });
    expect(added.status).toBe(201);
    let actions = added.body.data.review.actions;
    expect(actions).toHaveLength(1);
    expect(actions[0]).toMatchObject({ description: 'Add pool saturation metric review', status: 'Open' });
    expect(actions[0].owner.id).toBe(engineer.id);

    const updated = await request(app)
      .patch(`/api/v1/reviews/${reviewId}/actions/${actions[0].id}`)
      .set(engineerAuth())
      .send({ status: 'Done' });
    expect(updated.status).toBe(200);
    actions = updated.body.data.review.actions;
    expect(actions[0].status).toBe('Done');

    const badOwner = await request(app)
      .post(`/api/v1/reviews/${reviewId}/actions`)
      .set(engineerAuth())
      .send({ description: 'Unknown owner action', ownerId: '507f1f77bcf86cd799439011' });
    expect(badOwner.status).toBe(400);

    const badStatus = await request(app)
      .patch(`/api/v1/reviews/${reviewId}/actions/${actions[0].id}`)
      .set(engineerAuth())
      .send({ status: 'Cancelled' });
    expect(badStatus.status).toBe(400);

    const missingAction = await request(app)
      .patch(`/api/v1/reviews/${reviewId}/actions/507f1f77bcf86cd799439011`)
      .set(engineerAuth())
      .send({ status: 'Done' });
    expect(missingAction.status).toBe(404);

    const viewerAdd = await request(app)
      .post(`/api/v1/reviews/${reviewId}/actions`)
      .set(viewerAuth())
      .send({ description: 'Viewer action' });
    expect(viewerAdd.status).toBe(403);
  });
});
