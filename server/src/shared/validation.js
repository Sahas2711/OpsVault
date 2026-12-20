/**
 * Validation helpers shared by all modules.
 * Zod schemas are strict: unknown fields are rejected, not silently dropped.
 */
import { z } from 'zod';
import { badRequest } from './errors.js';

export const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

export const objectIdSchema = z
  .string({ error: 'Must be a valid identifier' })
  .regex(OBJECT_ID_PATTERN, 'Must be a valid identifier');

export const paramsWithId = (name) => z.object({ [name]: objectIdSchema }).strict();

/**
 * Parse request input with a Zod schema. Throws a 400 VALIDATION_ERROR with
 * field-level details on failure.
 */
export function parseWith(schema, input) {
  const result = schema.safeParse(input ?? {});
  if (!result.success) {
    throw badRequest(mapZodIssues(result.error));
  }
  return result.data;
}

/** Convert Zod issues into field-level details, including unknown object keys. */
export function mapZodIssues(error) {
  const details = [];
  for (const issue of error.issues) {
    if (issue.code === 'unrecognized_keys' && Array.isArray(issue.keys)) {
      for (const key of issue.keys) {
        details.push({
          field: [...issue.path, key].join('.') || key,
          message: 'Unknown field is not allowed',
        });
      }
      continue;
    }
    details.push({
      field: issue.path.length > 0 ? issue.path.join('.') : 'body',
      message: issue.message,
    });
  }
  return details;
}

export const trimmedString = (min, max, label) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

export const safeText = (min, max, label) =>
  z
    .string({ error: `${label} is required` })
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

export const emailSchema = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase()
  .max(254, 'Email must be at most 254 characters')
  .pipe(z.email('Email must be a valid email address'));
