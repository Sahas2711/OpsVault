import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/env.js';
import {
  clearDatabase,
  connectTestDatabase,
  disconnectTestDatabase,
} from '../helpers/database.js';

describe('health endpoints and platform middleware', () => {
  let app;
  let config;

  beforeAll(async () => {
    ({ app, config } = createTestApp());
    await connectTestDatabase();
    await clearDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  it('returns liveness at /health with a request id and security headers', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('ok');
    expect(response.body.data.database).toBe('connected');
    expect(response.body.requestId).toBeTruthy();
    expect(response.headers['x-request-id']).toBeTruthy();
    expect(response.headers['x-powered-by']).toBeUndefined();
    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });

  it('echoes a safe incoming request id and replaces an unsafe one', async () => {
    const safe = await request(app).get('/health').set('X-Request-Id', 'client-trace-1234');
    expect(safe.headers['x-request-id']).toBe('client-trace-1234');

    const unsafe = await request(app).get('/health').set('X-Request-Id', 'bad id with spaces');
    expect(unsafe.headers['x-request-id']).not.toBe('bad id with spaces');
    expect(unsafe.headers['x-request-id']).toMatch(/[0-9a-f-]{36}/);
  });

  it('reports readiness when the database connection responds', async () => {
    const response = await request(app).get('/api/v1/health/ready');
    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ status: 'ready', database: 'connected' });
  });

  it('returns the standard error envelope for unknown routes', async () => {
    const response = await request(app).get('/api/v1/does-not-exist');
    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      success: false,
      error: { code: 'RESOURCE_NOT_FOUND' },
    });
    expect(response.body.requestId).toBeTruthy();
  });

  it('rejects malformed JSON with a safe validation error', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email":');
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(JSON.stringify(response.body)).not.toContain('SyntaxError');
  });

  it('allows a configured CORS origin', async () => {
    const response = await request(app)
      .get('/health')
      .set('Origin', config.clientOrigins[0]);
    expect(response.headers['access-control-allow-origin']).toBe(config.clientOrigins[0]);
  });

  it('does not allow an unapproved CORS origin', async () => {
    const response = await request(app)
      .get('/health')
      .set('Origin', 'https://evil.example.com');
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('returns a safe 500 for unexpected errors and never leaks internals', async () => {
    // Exercise the central error handler directly with an unexpected error.
    const { createErrorHandler } = await import('../../src/middleware/errorHandler.js');
    const { createLogger } = await import('../../src/config/logger.js');
    const handler = createErrorHandler({ logger: createLogger('silent') });
    const req = { id: 'req-1', method: 'GET', originalUrl: '/api/v1/boom' };
    let statusCode;
    let payload;
    const res = {
      headersSent: false,
      status(code) {
        statusCode = code;
        return this;
      },
      json(body) {
        payload = body;
        return this;
      },
    };
    handler(new Error('secret internal failure detail'), req, res, () => {});
    expect(statusCode).toBe(500);
    expect(payload).toEqual({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Internal server error' },
      requestId: 'req-1',
    });
    expect(JSON.stringify(payload)).not.toContain('secret internal failure detail');
  });
});
