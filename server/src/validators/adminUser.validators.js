import { z } from 'zod';
import { strongPassword } from './auth.validators.js';

export const uuidParamSchema = z.object({
  id: z.string().uuid('Invalid resource ID format'),
});

export const createAdminUserSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().trim().toLowerCase().email('Enter a valid email address').max(160),
    password: strongPassword,
    role: z.enum(['editor', 'admin', 'super_admin']).default('editor'),
  })
  .strict();

export const updateAdminUserSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    role: z.enum(['editor', 'admin', 'super_admin']).optional(),
    isActive: z.boolean().optional(),
    revokeSessions: z.boolean().optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: 'Provide at least one field to update',
  });

export const auditQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(25),
    resource: z.string().trim().max(80).optional(),
    action: z.string().trim().max(80).optional(),
    actorId: z.string().uuid().optional(),
  })
  .strict();
