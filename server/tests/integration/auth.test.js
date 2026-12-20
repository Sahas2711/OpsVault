import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createTestApp, makeConfig } from '../helpers/env.js';
import {
  clearDatabase,
  connectTestDatabase,
  disconnectTestDatabase,
} from '../helpers/database.js';
import { createAdmin, createEngineer, createUser, createViewer, tokenFor } from '../helpers/factories.js';
import { User } from '../../src/modules/users/user.model.js';
import { ensureAdminAccount } from '../../src/modules/users/adminSeed.service.js';

const PASSWORD = 'Correct-Horse-Battery-9';

describe('authentication, RBAC and user administration', () => {
  let app;

  beforeAll(async () => {
    ({ app } = createTestApp());
    await connectTestDatabase();
  });

  afterEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  describe('registration', () => {
    it('registers a Viewer and never returns or stores the plain password', async () => {
      const response = await request(app).post('/api/v1/auth/register').send({
        name: '  Asha Example  ',
        email: 'Asha@Example.invalid',
        password: PASSWORD,
      });
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toMatchObject({
        name: 'Asha Example',
        email: 'asha@example.invalid',
        role: 'Viewer',
      });
      expect(response.body.data.user).not.toHaveProperty('passwordHash');
      expect(response.body.data.user).not.toHaveProperty('password');

      const stored = await User.findOne({ email: 'asha@example.invalid' }).select('+passwordHash');
      expect(stored.passwordHash).not.toBe(PASSWORD);
      expect(stored.passwordHash.startsWith('$2')).toBe(true);
    });

    it('rejects a duplicate email with case variation', async () => {
      await request(app)
        .post('/api/v1/auth/register')
        .send({ name: 'Asha Example', email: 'asha@example.invalid', password: PASSWORD });
      const duplicateResponse = await request(app)
        .post('/api/v1/auth/register')
        .send({ name: 'Another Asha', email: 'ASHA@EXAMPLE.INVALID', password: PASSWORD });
      expect(duplicateResponse.status).toBe(409);
      expect(duplicateResponse.body.error.code).toBe('DUPLICATE_RESOURCE');
    });

    it('rejects an invalid role field instead of accepting mass assignment', async () => {
      const response = await request(app).post('/api/v1/auth/register').send({
        name: 'Sneaky User',
        email: 'sneaky@example.invalid',
        password: PASSWORD,
        role: 'Admin',
      });
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details.some((d) => d.field.includes('role'))).toBe(true);
      expect(await User.countDocuments()).toBe(0);
    });

    it('returns field-level validation errors for invalid input', async () => {
      const response = await request(app).post('/api/v1/auth/register').send({
        name: 'A',
        email: 'not-an-email',
        password: 'short',
      });
      expect(response.status).toBe(400);
      const fields = response.body.error.details.map((d) => d.field);
      expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password']));
    });
  });

  describe('login', () => {
    it('returns a token and safe user for valid credentials', async () => {
      await createUser({ email: 'viewer@example.invalid' });
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'VIEWER@example.invalid', password: PASSWORD });
      expect(response.status).toBe(200);
      expect(typeof response.body.data.token).toBe('string');
      expect(response.body.data.token.split('.')).toHaveLength(3);
      expect(response.body.data.user.email).toBe('viewer@example.invalid');
      expect(response.body.data.user).not.toHaveProperty('passwordHash');
    });

    it('gives the same generic rejection for a wrong password and an unknown email', async () => {
      await createUser({ email: 'viewer@example.invalid' });
      const wrongPassword = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'viewer@example.invalid', password: 'Wrong-Horse-Battery-9' });
      const unknownEmail = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'nobody@example.invalid', password: PASSWORD });

      expect(wrongPassword.status).toBe(401);
      expect(unknownEmail.status).toBe(401);
      expect(wrongPassword.body.error).toEqual(unknownEmail.body.error);
      expect(wrongPassword.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('rejects login when email or password is missing', async () => {
      const response = await request(app).post('/api/v1/auth/login').send({ email: 'a@b.invalid' });
      expect(response.status).toBe(400);
      expect(response.body.error.details[0].field).toBe('password');
    });
  });

  describe('current user and token validation', () => {
    it('returns the current profile for a valid token', async () => {
      const { user, id } = await createEngineer();
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${tokenFor(user)}`);
      expect(response.status).toBe(200);
      expect(response.body.data.user).toMatchObject({ id, role: 'Engineer' });
      expect(response.body.data.user).not.toHaveProperty('passwordHash');
    });

    it('rejects a missing, malformed, wrongly signed or expired token', async () => {
      const { user } = await createEngineer();
      const config = makeConfig();

      const missing = await request(app).get('/api/v1/auth/me');
      expect(missing.status).toBe(401);
      expect(missing.body.error.code).toBe('AUTH_REQUIRED');

      const malformed = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer not-a-real-token');
      expect(malformed.status).toBe(401);

      const wrongSecret = jwt.sign({ sub: String(user._id) }, 'x'.repeat(40), {
        algorithm: 'HS256',
        expiresIn: '10m',
        issuer: 'opsvault',
        audience: 'opsvault-api',
      });
      const wronglySigned = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${wrongSecret}`);
      expect(wronglySigned.status).toBe(401);

      const expired = jwt.sign({ sub: String(user._id) }, config.jwtSecret, {
        algorithm: 'HS256',
        expiresIn: '-1s',
        issuer: 'opsvault',
        audience: 'opsvault-api',
      });
      const expiredResponse = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${expired}`);
      expect(expiredResponse.status).toBe(401);

      const deletedUser = await createEngineer('deleted@example.invalid');
      const token = tokenFor(deletedUser.user);
      await User.deleteOne({ _id: deletedUser.user._id });
      const goneResponse = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(goneResponse.status).toBe(401);
    });
  });

  describe('Admin user administration', () => {
    it('allows an Admin to list users with pagination and safe fields', async () => {
      const admin = await createAdmin();
      await createViewer('viewer1@example.invalid');
      await createEngineer('engineer1@example.invalid');

      const response = await request(app)
        .get('/api/v1/users?limit=2')
        .set('Authorization', `Bearer ${tokenFor(admin.user)}`);
      expect(response.status).toBe(200);
      expect(response.body.data.items).toHaveLength(2);
      expect(response.body.meta).toMatchObject({ total: 3, page: 1, limit: 2, totalPages: 2 });
      for (const item of response.body.data.items) {
        expect(item).not.toHaveProperty('passwordHash');
      }
    });

    it('rejects non-Admin roles on user administration', async () => {
      const engineer = await createEngineer();
      const viewer = await createViewer();

      for (const actor of [engineer, viewer]) {
        const list = await request(app)
          .get('/api/v1/users')
          .set('Authorization', `Bearer ${tokenFor(actor.user)}`);
        expect(list.status).toBe(403);
        expect(list.body.error.code).toBe('FORBIDDEN');
      }
    });

    it('lets an Admin change a role and applies it on the next request', async () => {
      const admin = await createAdmin();
      const target = await createViewer('promote@example.invalid');
      const targetToken = tokenFor(target.user);

      const before = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${targetToken}`);
      expect(before.body.data.user.role).toBe('Viewer');

      const change = await request(app)
        .patch(`/api/v1/users/${target.id}/role`)
        .set('Authorization', `Bearer ${tokenFor(admin.user)}`)
        .send({ role: 'Engineer' });
      expect(change.status).toBe(200);
      expect(change.body.data.user.role).toBe('Engineer');

      const after = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${targetToken}`);
      expect(after.body.data.user.role).toBe('Engineer');

      const assignable = await request(app)
        .get('/api/v1/users/assignable')
        .set('Authorization', `Bearer ${tokenFor(target.user)}`);
      expect(assignable.body.data.items.map((u) => u.id)).toContain(target.id);
      expect(assignable.body.data.items[0]).not.toHaveProperty('email');
    });

    it('rejects an Engineer changing a role', async () => {
      const engineer = await createEngineer();
      const target = await createViewer('target@example.invalid');
      const response = await request(app)
        .patch(`/api/v1/users/${target.id}/role`)
        .set('Authorization', `Bearer ${tokenFor(engineer.user)}`)
        .send({ role: 'Admin' });
      expect(response.status).toBe(403);
      const unchanged = await User.findById(target.id);
      expect(unchanged.role).toBe('Viewer');
    });

    it('rejects malformed ids, unknown users and invalid roles', async () => {
      const admin = await createAdmin();
      const token = tokenFor(admin.user);

      const badId = await request(app)
        .patch('/api/v1/users/not-an-id/role')
        .set('Authorization', `Bearer ${token}`)
        .send({ role: 'Engineer' });
      expect(badId.status).toBe(400);

      const missing = await request(app)
        .patch('/api/v1/users/507f1f77bcf86cd799439011/role')
        .set('Authorization', `Bearer ${token}`)
        .send({ role: 'Engineer' });
      expect(missing.status).toBe(404);

      const badRole = await request(app)
        .patch(`/api/v1/users/${admin.id}/role`)
        .set('Authorization', `Bearer ${token}`)
        .send({ role: 'SuperAdmin' });
      expect(badRole.status).toBe(400);

      const extraField = await request(app)
        .patch(`/api/v1/users/${admin.id}/role`)
        .set('Authorization', `Bearer ${token}`)
        .send({ role: 'Admin', passwordHash: 'forged' });
      expect(extraField.status).toBe(400);
    });

    it('protects the last Admin from demotion but allows demotion when another Admin exists', async () => {
      const admin = await createAdmin('admin1@example.invalid');
      const token = tokenFor(admin.user);

      const blocked = await request(app)
        .patch(`/api/v1/users/${admin.id}/role`)
        .set('Authorization', `Bearer ${token}`)
        .send({ role: 'Viewer' });
      expect(blocked.status).toBe(409);
      expect(blocked.body.error.code).toBe('LAST_ADMIN_PROTECTED');

      const secondAdmin = await createAdmin('admin2@example.invalid');
      const allowed = await request(app)
        .patch(`/api/v1/users/${secondAdmin.id}/role`)
        .set('Authorization', `Bearer ${token}`)
        .send({ role: 'Viewer' });
      expect(allowed.status).toBe(200);
      expect(allowed.body.data.user.role).toBe('Viewer');
    });
  });

  describe('platform protections', () => {
    it('rate limits authentication requests after the configured ceiling', async () => {
      const { app: limitedApp } = createTestApp({ RATE_LIMIT_MAX: '3' });
      for (let index = 0; index < 3; index += 1) {
        const response = await request(limitedApp)
          .post('/api/v1/auth/login')
          .send({ email: 'nobody@example.invalid', password: PASSWORD });
        expect(response.status).toBe(401);
      }
      const blocked = await request(limitedApp)
        .post('/api/v1/auth/login')
        .send({ email: 'nobody@example.invalid', password: PASSWORD });
      expect(blocked.status).toBe(429);
      expect(blocked.body.error.code).toBe('RATE_LIMITED');
    });

    it('creates the Admin seed account idempotently from explicit configuration', async () => {
      const config = { email: 'seed-admin@opsvault.invalid', password: PASSWORD, bcryptRounds: 4 };
      const first = await ensureAdminAccount(config);
      expect(first.created).toBe(true);
      const second = await ensureAdminAccount(config);
      expect(second.created).toBe(false);

      const stored = await User.findOne({ email: config.email }).select('+passwordHash');
      expect(stored.role).toBe('Admin');
      expect(stored.passwordHash).not.toBe(PASSWORD);
      expect(await User.countDocuments({ role: 'Admin' })).toBe(1);
    });
  });
});
