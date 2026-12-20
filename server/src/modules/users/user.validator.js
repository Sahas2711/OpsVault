import { z } from 'zod';
import { ROLE_VALUES } from '../../shared/constants.js';
import { paramsWithId } from '../../shared/validation.js';

export const listUsersQuerySchema = z
  .object({
    page: z.string().optional(),
    limit: z.string().optional(),
    sort: z.string().optional(),
    order: z.string().optional(),
    role: z.enum(ROLE_VALUES).optional(),
    q: z.string().max(100).optional(),
  })
  .strict();

export const userIdParamsSchema = paramsWithId('userId');

export const updateRoleBodySchema = z
  .object({
    role: z.enum(ROLE_VALUES, { error: 'Role must be Admin, Engineer or Viewer' }),
  })
  .strict();
