import { badRequest } from '../shared/errors.js';
import { mapZodIssues } from '../shared/validation.js';

/**
 * Validate request parts with Zod schemas and expose the parsed values on
 * req.valid. Unknown fields are rejected because schemas are strict.
 */
export function validate(schemas) {
  return function validateRequest(req, res, next) {
    const valid = {};
    for (const part of ['params', 'query', 'body']) {
      const schema = schemas[part];
      if (!schema) continue;
      const result = schema.safeParse(req[part] ?? {});
      if (!result.success) {
        return next(badRequest(mapZodIssues(result.error)));
      }
      valid[part] = result.data;
    }
    req.valid = valid;
    return next();
  };
}
