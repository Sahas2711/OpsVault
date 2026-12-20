/**
 * Shared pagination and sorting parser.
 * Rejects invalid page/limit values and non-allow-listed sort fields.
 */
import { badRequest } from './errors.js';

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

function parseInteger(value, field, { min, max, fallback }) {
  if (value === undefined || value === '') return fallback;
  if (typeof value !== 'string') {
    throw badRequest([{ field, message: 'Must be a single value' }]);
  }
  if (!/^\d+$/.test(value)) {
    throw badRequest([{ field, message: `Must be an integer between ${min} and ${max}` }]);
  }
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < min || number > max) {
    throw badRequest([{ field, message: `Must be an integer between ${min} and ${max}` }]);
  }
  return number;
}

export function parsePagination(query = {}, options = {}) {
  const maxLimit = options.maxLimit ?? MAX_LIMIT;
  const defaultLimit = options.defaultLimit ?? DEFAULT_LIMIT;
  const page = parseInteger(query.page, 'page', { min: 1, max: 1_000_000, fallback: DEFAULT_PAGE });
  const limit = parseInteger(query.limit, 'limit', { min: 1, max: maxLimit, fallback: defaultLimit });
  return { page, limit, skip: (page - 1) * limit };
}

export function buildPageMeta({ total, page, limit }) {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

/**
 * Parse sort/order using an allow-list. Always adds an `_id` tie-breaker so
 * pages are deterministic.
 */
export function parseSort(query = {}, allowedFields, defaultField, fallbackOrder = 'desc') {
  const allowed = new Set(allowedFields);
  const field = query.sort === undefined || query.sort === '' ? defaultField : String(query.sort);
  if (!allowed.has(field)) {
    throw badRequest([{ field: 'sort', message: 'Sort field is not allowed' }]);
  }
  let order = query.order === undefined || query.order === '' ? fallbackOrder : String(query.order);
  if (order !== 'asc' && order !== 'desc') {
    throw badRequest([{ field: 'order', message: 'Order must be asc or desc' }]);
  }
  if (query.order === undefined || query.order === '') {
    order = fallbackOrder;
  }
  const direction = order === 'asc' ? 1 : -1;
  return { [field]: direction, _id: direction };
}
