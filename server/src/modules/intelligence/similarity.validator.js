import { z } from 'zod';
import { paramsWithId } from '../../shared/validation.js';

export const similarParamsSchema = paramsWithId('incidentId');

export const similarQuerySchema = z
  .object({
    limit: z.coerce
      .number({ error: 'limit must be an integer between 1 and 20' })
      .int('limit must be an integer between 1 and 20')
      .min(1, 'limit must be an integer between 1 and 20')
      .max(20, 'limit must be an integer between 1 and 20')
      .optional(),
  })
  .strict();
