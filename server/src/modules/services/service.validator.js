import { z } from 'zod';
import { objectIdSchema, paramsWithId, trimmedString } from '../../shared/validation.js';
import {
  CRITICALITIES,
  ENVIRONMENTS,
  HEALTH_SOURCES,
  HEALTH_STATUSES,
} from './service.model.js';

const serviceFields = {
  name: trimmedString(2, 120, 'Name'),
  description: z.string().max(2000, 'Description must be at most 2000 characters').optional(),
  environment: z.enum(ENVIRONMENTS, { error: 'Environment must be Development, Staging or Production' }),
  ownerUserId: objectIdSchema,
  criticality: z.enum(CRITICALITIES, { error: 'Criticality must be Critical, High, Medium or Low' }),
  healthStatus: z.enum(HEALTH_STATUSES, {
    error: 'Health status must be Healthy, Degraded, Down or Unknown',
  }),
  healthSource: z.enum(HEALTH_SOURCES, { error: 'Health source must be Manual or Simulated' }),
};

export const createServiceSchema = z
  .object({
    name: serviceFields.name,
    description: serviceFields.description,
    environment: serviceFields.environment,
    ownerUserId: serviceFields.ownerUserId,
    criticality: serviceFields.criticality,
    healthStatus: serviceFields.healthStatus.optional(),
    healthSource: serviceFields.healthSource.optional(),
  })
  .strict();

export const updateServiceSchema = z
  .object({
    name: serviceFields.name.optional(),
    description: serviceFields.description,
    environment: serviceFields.environment.optional(),
    ownerUserId: serviceFields.ownerUserId.optional(),
    criticality: serviceFields.criticality.optional(),
    healthStatus: serviceFields.healthStatus.optional(),
    healthSource: serviceFields.healthSource.optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required',
  });

export const serviceHealthSchema = z
  .object({
    healthStatus: serviceFields.healthStatus,
    healthSource: serviceFields.healthSource,
  })
  .strict();

export const listServicesQuerySchema = z
  .object({
    page: z.string().optional(),
    limit: z.string().optional(),
    sort: z.string().optional(),
    order: z.string().optional(),
    environment: z.enum(ENVIRONMENTS).optional(),
    criticality: z.enum(CRITICALITIES).optional(),
    q: z.string().max(100).optional(),
  })
  .strict();

export const serviceIdParamsSchema = paramsWithId('serviceId');

export const serviceDetailQuerySchema = z
  .object({
    page: z.string().optional(),
    limit: z.string().optional(),
  })
  .strict();
