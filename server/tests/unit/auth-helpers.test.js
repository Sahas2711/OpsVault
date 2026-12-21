import { describe, expect, it } from 'vitest';
import {
  hashPassword,
  validatePassword,
  verifyPassword,
} from '../../src/modules/auth/password.js';
import { signAccessToken, verifyAccessToken } from '../../src/modules/auth/token.js';
import { loadAdminSeedConfig } from '../../src/config/seedEnv.js';
import { ConfigError } from '../../src/config/env.js';
import { toUserDto } from '../../src/modules/users/user.dto.js';
import { makeConfig } from '../helpers/env.js';

describe('password policy and hashing', () => {
  it('accepts passwords between 12 and 128 characters', () => {
    expect(validatePassword('a'.repeat(12))).toEqual([]);
    expect(validatePassword('a'.repeat(128))).toEqual([]);
  });

  it('rejects short, long and empty passwords', () => {
    expect(validatePassword('short').length).toBe(1);
    expect(validatePassword('a'.repeat(129)).length).toBe(1);
    expect(validatePassword('').length).toBe(1);
    expect(validatePassword(undefined).length).toBe(1);
  });

  it('stores a bcrypt hash that never equals the plain text', async () => {
    const password = 'Correct-Horse-Battery-9';
    const hash = await hashPassword(password, 4);
    expect(hash).not.toBe(password);
    expect(hash.startsWith('$2')).toBe(true);
    expect(await verifyPassword(password, hash)).toBe(true);
    expect(await verifyPassword('Wrong-Horse-Battery-9', hash)).toBe(false);
    expect(await verifyPassword(password, undefined)).toBe(false);
  });
});

describe('JWT helpers', () => {
  it('signs and verifies a token with the expected claims', () => {
    const config = makeConfig();
    const token = signAccessToken('507f1f77bcf86cd799439011', config);
    const payload = verifyAccessToken(token, config);
    expect(payload.sub).toBe('507f1f77bcf86cd799439011');
    expect(payload.iss).toBe('opsvault');
    expect(payload.aud).toBe('opsvault-api');
    expect(payload.exp).toBeGreaterThan(payload.iat);
  });

  it('rejects a token signed with another secret', () => {
    const token = signAccessToken('507f1f77bcf86cd799439011', makeConfig());
    const otherConfig = makeConfig({
      JWT_SECRET: 'another-secret-that-is-also-at-least-32-characters',
    });
    expect(() => verifyAccessToken(token, otherConfig)).toThrow();
  });

  it('rejects malformed tokens', () => {
    expect(() => verifyAccessToken('not-a-token', makeConfig())).toThrow();
  });
});

describe('Admin seed configuration', () => {
  const valid = {
    MONGODB_URI: 'mongodb://127.0.0.1:27017/opsvault',
    ADMIN_EMAIL: 'Admin@OpsVault.invalid',
    ADMIN_PASSWORD: 'Correct-Horse-Battery-9',
  };

  it('normalizes the admin email and requires explicit credentials', () => {
    const config = loadAdminSeedConfig(valid);
    expect(config.email).toBe('admin@opsvault.invalid');
    expect(config.bcryptRounds).toBe(12);
  });

  it('fails safely with key names when admin configuration is missing', () => {
    let caught;
    try {
      loadAdminSeedConfig({ MONGODB_URI: valid.MONGODB_URI });
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(ConfigError);
    expect(caught.message).toContain('ADMIN_EMAIL');
    expect(caught.message).toContain('ADMIN_PASSWORD');
  });

  it('rejects a short admin password', () => {
    expect(() => loadAdminSeedConfig({ ...valid, ADMIN_PASSWORD: 'short' })).toThrow(ConfigError);
  });
});

describe('safe user DTO', () => {
  it('never includes passwordHash', () => {
    const dto = toUserDto({
      _id: '507f1f77bcf86cd799439011',
      name: 'Test User',
      email: 'test@example.invalid',
      role: 'Viewer',
      passwordHash: 'secret-hash',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    expect(dto).not.toHaveProperty('passwordHash');
    expect(dto).not.toHaveProperty('password');
    expect(dto.role).toBe('Viewer');
  });
});
