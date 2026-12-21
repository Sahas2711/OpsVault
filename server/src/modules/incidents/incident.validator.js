import { z } from 'zod';
import { objectIdSchema, paramsWithId, trimmedString } from '../../shared/validation.js';
import { INCIDENT_SEVERITIES, ROOT_CAUSE_CATEGORIES } from './incident.model.js';
import { INCIDENT_STATUSES } from './transitions.js';

const nonBlank = (min, max, label) =>
  z
    .string({ error: `${label} is required` })
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`)
    .refine((value) => value.trim().length > 0, `${label} must not be blank`);

const expectedVersionSchema = z
  .number({ error: 'expectedVersion is required' })
  .int('expectedVersion must be an integer')
  .min(1, 'expectedVersion must be at least 1');

const nullableObjectId = z.union([objectIdSchema, z.null()]);

const severitySchema = z.enum(INCIDENT_SEVERITIES, {
  error: 'Severity must be one of SEV1, SEV2, SEV3, SEV4',
});
const statusSchema = z.enum(INCIDENT_STATUSES, {
  error: 'Status must be Open, Investigating, Mitigated, Resolved or Closed',
});

export const incidentIdParamsSchema = paramsWithId('incidentId');

export const createIncidentSchema = z
  .object({
    title: trimmedString(5, 160, 'Title'),
    description: nonBlank(1, 10000, 'Description'),
    severity: severitySchema,
    serviceId: objectIdSchema,
    assigneeId: nullableObjectId.optional(),
  })
  .strict();

export const updateIncidentSchema = z
  .object({
    expectedVersion: expectedVersionSchema,
    title: trimmedString(5, 160, 'Title').optional(),
    description: nonBlank(1, 10000, 'Description').optional(),
    severity: severitySchema.optional(),
    assigneeId: nullableObjectId.optional(),
  })
  .strict()
  .refine(
    (value) =>
      value.title !== undefined ||
      value.description !== undefined ||
      value.severity !== undefined ||
      value.assigneeId !== undefined,
    { message: 'At least one editable field is required' },
  );

export const incidentTransitionSchema = z
  .object({
    toStatus: statusSchema,
    expectedVersion: expectedVersionSchema,
  })
  .strict();

export const listIncidentsQuerySchema = z
  .object({
    page: z.string().optional(),
    limit: z.string().optional(),
    sort: z.string().optional(),
    order: z.string().optional(),
    q: z.string().max(100).optional(),
    status: statusSchema.optional(),
    severity: severitySchema.optional(),
    serviceId: objectIdSchema.optional(),
    assigneeId: objectIdSchema.optional(),
  })
  .strict();

export const incidentDetailQuerySchema = z
  .object({
    page: z.string().optional(),
    limit: z.string().optional(),
  })
  .strict();

export const incidentEventsQuerySchema = z
  .object({
    page: z.string().optional(),
    limit: z.string().optional(),
    sort: z.string().optional(),
    order: z.string().optional(),
  })
  .strict();

// --- Investigation request schemas (validated on nested incident routes) ---

export const timelineEntrySchema = z
  .object({
    body: nonBlank(1, 5000, 'Timeline note'),
    expectedVersion: expectedVersionSchema.optional(),
  })
  .strict();

export const investigationPatchSchema = z
  .object({
    symptoms: z
      .array(nonBlank(1, 2000, 'Symptom'))
      .max(30, 'An incident can have at most 30 symptoms')
      .optional(),
    impact: z
      .string({ error: 'Impact must be a string' })
      .max(5000, 'Impact must be at most 5000 characters')
      .optional(),
    expectedVersion: expectedVersionSchema.optional(),
  })
  .strict()
  .refine((value) => value.symptoms !== undefined || value.impact !== undefined, {
    message: 'At least one of symptoms or impact is required',
  });

export const suspectedCauseSchema = z
  .object({
    description: nonBlank(1, 2000, 'Suspected root cause'),
    expectedVersion: expectedVersionSchema.optional(),
  })
  .strict();

export const confirmedCauseSchema = z
  .object({
    description: nonBlank(1, 2000, 'Confirmed root cause'),
    category: z.enum(ROOT_CAUSE_CATEGORIES, {
      error: 'Category must be from the controlled root-cause category list',
    }),
    resolutionSummary: nonBlank(1, 5000, 'Resolution summary'),
    expectedVersion: expectedVersionSchema.optional(),
  })
  .strict();

export const actionCreateSchema = z
  .object({
    description: nonBlank(1, 2000, 'Action description'),
    type: z.enum(['Corrective', 'Preventive'], {
      error: 'Action type must be Corrective or Preventive',
    }),
    ownerId: nullableObjectId.optional(),
    expectedVersion: expectedVersionSchema.optional(),
  })
  .strict();

export const actionUpdateSchema = z
  .object({
    status: z.enum(['Open', 'InProgress', 'Done'], {
      error: 'Action status must be Open, InProgress or Done',
    }),
    expectedVersion: expectedVersionSchema.optional(),
  })
  .strict();

export const actionParamsSchema = z
  .object({ incidentId: objectIdSchema, actionId: objectIdSchema })
  .strict();
