import { z } from 'zod';

export const createEnquirySchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name.').max(120),
    email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(160),
    subject: z.string().trim().min(2, 'Choose what your message is about.').max(160),
    message: z.string().trim().min(10, 'Write at least 10 characters so we can help.').max(3000),
  })
  .strict();

export const updateEnquirySchema = z
  .object({
    status: z.enum(['new', 'in_progress', 'resolved', 'archived']).optional(),
    adminNotes: z.string().trim().max(1500).optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: 'Provide at least status or adminNotes to update',
  });

export const enquiryQuerySchema = z
  .object({
    status: z.enum(['new', 'in_progress', 'resolved', 'archived']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(25),
  })
  .strict();
