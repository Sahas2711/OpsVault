import { z } from 'zod';
import { objectIdSchema, paramsWithId, trimmedString } from '../../shared/validation.js';
import { RUNBOOK_CATEGORIES } from './runbook.model.js';

const nonBlank = (min, max, label) =>
  z
    .string({ error: `${label} is required` })
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`)
    .refine((value) => value.trim().length > 0, `${label} must not be blank`);

const categorySchema = z.enum(RUNBOOK_CATEGORIES, {
  error: 'Category must be from the controlled runbook category list',
});

const linkArray = z
  .array(objectIdSchema)
  .max(20, 'At most 20 links are allowed per array')
  .optional();

export const createRunbookSchema = z
  .object({
    title: trimmedString(3, 160, 'Title'),
    category: categorySchema,
    instructions: nonBlank(1, 20000, 'Instructions'),
    serviceIds: linkArray,
    incidentIds: linkArray,
  })
  .strict();

export const updateRunbookSchema = z
  .object({
    title: trimmedString(3, 160, 'Title').optional(),
    category: categorySchema.optional(),
    instructions: nonBlank(1, 20000, 'Instructions').optional(),
    serviceIds: linkArray,
    incidentIds: linkArray,
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required',
  });

export const listRunbooksQuerySchema = z
  .object({
    page: z.string().optional(),
    limit: z.string().optional(),
    sort: z.string().optional(),
    order: z.string().optional(),
    q: z.string().max(100).optional(),
    category: categorySchema.optional(),
    serviceId: objectIdSchema.optional(),
    incidentId: objectIdSchema.optional(),
  })
  .strict();

export const runbookIdParamsSchema = paramsWithId('runbookId');
