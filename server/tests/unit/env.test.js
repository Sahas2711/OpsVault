import { describe, expect, it } from 'vitest';
import { ConfigError, loadEnv } from '../../src/config/env.js';
import { makeEnv } from '../helpers/env.js';

describe('loadEnv', () => {
  it('returns a normalized, frozen configuration', () => {
    const config = loadEnv(
      makeEnv({
        CLIENT_ORIGIN: 'https://app.example.com, https://preview.example.com',
        BCRYPT_ROUNDS: '10',
      }),
    );
    expect(config.nodeEnv).toBe('test');
    expect(config.port).toBe(5000);
    expect(config.clientOrigins).toEqual([
      'https://app.example.com',
      'https://preview.example.com',
    ]);
    expect(config.bcryptRounds).toBe(10);
    expect(Object.isFrozen(config)).toBe(true);
  });

  it('applies documented defaults for optional values', () => {
    const env = makeEnv();
    delete env.PORT;
    delete env.BCRYPT_ROUNDS;
    delete env.RATE_LIMIT_MAX;
    delete env.LOG_LEVEL;
    const config = loadEnv(env);
    expect(config.port).toBe(5000);
    expect(config.bcryptRounds).toBe(12);
    expect(config.rateLimitMax).toBe(300);
    expect(config.logLevel).toBe('silent');
  });

  it('names missing required keys and never prints values', () => {
    const env = makeEnv({ JWT_SECRET: 'too-short-secret', MONGODB_URI: '' });
    let caught;
    try {
      loadEnv(env);
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(ConfigError);
    expect(caught.message).toContain('JWT_SECRET');
    expect(caught.message).toContain('MONGODB_URI');
    expect(caught.message).not.toContain('too-short-secret');
  });

  it('rejects invalid enums, durations, origins and numbers', () => {
    expect(() => loadEnv(makeEnv({ NODE_ENV: 'staging' }))).toThrow(ConfigError);
    expect(() => loadEnv(makeEnv({ JWT_EXPIRES_IN: 'soon' }))).toThrow(ConfigError);
    expect(() => loadEnv(makeEnv({ CLIENT_ORIGIN: 'http://localhost:5173/path' }))).toThrow(
      ConfigError,
    );
    expect(() => loadEnv(makeEnv({ CLIENT_ORIGIN: '*' }))).toThrow(ConfigError);
    expect(() => loadEnv(makeEnv({ PORT: 'abc' }))).toThrow(ConfigError);
    expect(() => loadEnv(makeEnv({ BCRYPT_ROUNDS: '40' }))).toThrow(ConfigError);
    expect(() => loadEnv(makeEnv({ LOG_LEVEL: 'verbose' }))).toThrow(ConfigError);
  });
});
