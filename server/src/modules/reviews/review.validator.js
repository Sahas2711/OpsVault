import { z } from 'zod';
import { objectIdSchema, paramsWithId } from '../../shared/validation.js';

const nonBlank = (max, label) =>
  z
    .string({ error: `${label} is required` })
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`)
    .refine((value) => value.trim().length > 0, `${label} must not be blank`);

const reviewFields = {
  summary: nonBlank(10000, 'Summary'),
  rootCause: nonBlank(5000, 'Root cause'),
  impactAssessment: nonBlank(5000, 'Impact assessment'),
  resolutionDetails: nonBlank(5000, 'Resolution details'),
  lessonsLearned: nonBlank(5000, 'Lessons learned'),
};

export const createReviewSchema = z
  .object({
    summary: reviewFields.summary,
    rootCause: reviewFields.rootCause,
    impactAssessment: reviewFields.impactAssessment,
    resolutionDetails: reviewFields.resolutionDetails,
    lessonsLearned: reviewFields.lessonsLearned,
  })
  .strict();

export const updateReviewSchema = z
  .object({
    summary: reviewFields.summary.optional(),
    rootCause: reviewFields.rootCause.optional(),
    impactAssessment: reviewFields.impactAssessment.optional(),
    resolutionDetails: reviewFields.resolutionDetails.optional(),
    lessonsLearned: reviewFields.lessonsLearned.optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required',
  });

export const reviewActionCreateSchema = z
  .object({
    description: nonBlank(2000, 'Action description'),
    ownerId: z.union([objectIdSchema, z.null()]).optional(),
    status: z
      .enum(['Open', 'InProgress', 'Done'], {
        error: 'Action status must be Open, InProgress or Done',
      })
      .optional(),
  })
  .strict();

export const reviewActionUpdateSchema = z
  .object({
    status: z.enum(['Open', 'InProgress', 'Done'], {
      error: 'Action status must be Open, InProgress or Done',
    }),
  })
  .strict();

export const incidentIdParamsSchema = paramsWithId('incidentId');
export const reviewIdParamsSchema = paramsWithId('reviewId');
export const reviewActionParamsSchema = z
  .object({ reviewId: objectIdSchema, actionId: objectIdSchema })
  .strict();
