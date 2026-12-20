import { describe, expect, it } from 'vitest';
import { buildPageMeta, parsePagination, parseSort } from '../../src/shared/pagination.js';
import { AppError } from '../../src/shared/errors.js';

function expectValidationError(fn, field) {
  try {
    fn();
    throw new Error('Expected validation error');
  } catch (error) {
    expect(error).toBeInstanceOf(AppError);
    expect(error.status).toBe(400);
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.details[0].field).toBe(field);
  }
}

describe('parsePagination', () => {
  it('uses default page and limit', () => {
    expect(parsePagination({})).toEqual({ page: 1, limit: 20, skip: 0 });
  });

  it('computes skip for later pages', () => {
    expect(parsePagination({ page: '3', limit: '10' })).toEqual({ page: 3, limit: 10, skip: 20 });
  });

  it('accepts the maximum limit of 100', () => {
    expect(parsePagination({ limit: '100' }).limit).toBe(100);
  });

  it('rejects an unbounded limit (limit 1000)', () => {
    expectValidationError(() => parsePagination({ limit: '1000' }), 'limit');
  });

  it('rejects page zero, negative and non-numeric values', () => {
    expectValidationError(() => parsePagination({ page: '0' }), 'page');
    expectValidationError(() => parsePagination({ page: '-1' }), 'page');
    expectValidationError(() => parsePagination({ page: 'abc' }), 'page');
    expectValidationError(() => parsePagination({ limit: '10.5' }), 'limit');
    expectValidationError(() => parsePagination({ limit: ['1', '2'] }), 'limit');
  });

  it('builds page metadata', () => {
    expect(buildPageMeta({ total: 21, page: 2, limit: 20 })).toEqual({
      total: 21,
      page: 2,
      limit: 20,
      totalPages: 2,
    });
    expect(buildPageMeta({ total: 0, page: 1, limit: 20 }).totalPages).toBe(0);
  });
});

describe('parseSort', () => {
  it('returns default sort with an id tie-breaker', () => {
    expect(parseSort({}, ['createdAt', 'title'], 'createdAt')).toEqual({
      createdAt: -1,
      _id: -1,
    });
  });

  it('supports ascending order', () => {
    expect(parseSort({ sort: 'title', order: 'asc' }, ['createdAt', 'title'], 'createdAt')).toEqual({
      title: 1,
      _id: 1,
    });
  });

  it('rejects sort fields that are not allow-listed', () => {
    expectValidationError(
      () => parseSort({ sort: 'passwordHash' }, ['createdAt'], 'createdAt'),
      'sort',
    );
    expectValidationError(
      () => parseSort({ sort: 'createdAt', order: 'sideways' }, ['createdAt'], 'createdAt'),
      'order',
    );
  });
});
