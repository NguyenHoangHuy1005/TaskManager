import { z } from 'zod';

const todoStatusValues = ['all', 'active', 'completed', 'overdue'] as const;
const recurrenceValues = ['none', 'daily', 'weekly', 'monthly', 'annually', 'weekday'] as const;

const deadlineDateFilterSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Deadline date must be in YYYY-MM-DD format')
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

// Accept ISO datetime string, JS Date, or null — no past-date restriction
const deadlineInputSchema = z
  .union([z.string().datetime({ offset: true }), z.date(), z.null()])
  .transform((value) => {
    if (value === null) return null;
    if (value instanceof Date) return value;
    return new Date(value);
  });

export const todoIdParamsSchema = z.object({
  id: z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Invalid todo id'),
});

export const todoQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .max(100, 'Search term cannot exceed 100 characters')
    .optional()
    .transform((value: string | undefined) => (value && value.length > 0 ? value : undefined)),
  status: z.enum(todoStatusValues).optional().default('all'),
  deadlineDate: deadlineDateFilterSchema,
  page: z.coerce.number().int().min(1, 'Page must be at least 1').optional().default(1),
  limit: z.coerce.number().int().min(1, 'Limit must be at least 1').max(100, 'Limit cannot exceed 100').optional().default(10),
});

export const createTodoBodySchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(99, 'Title cannot exceed 99 characters'),
  description: z
    .string()
    .trim()
    .max(500, 'Description cannot exceed 500 characters')
    .optional(),
  color: z.string().trim().optional(),
  // Deadline is fully optional — null or omitted means "no specific date"
  deadline: deadlineInputSchema.optional().nullable(),
  recurrence: z.enum(recurrenceValues).optional().default('none'),
});

export const updateTodoBodySchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Title must be at least 1 character')
      .max(99, 'Title cannot exceed 99 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .max(500, 'Description cannot exceed 500 characters')
      .optional(),
    completed: z.boolean().optional(),
    color: z.string().trim().optional(),
    deadline: deadlineInputSchema.optional().nullable(),
    recurrence: z.enum(recurrenceValues).optional(),
  })
  .refine((value) =>
    Object.values(value).some((item) => item !== undefined)
  , {
    message: 'At least one field is required to update a todo',
  });