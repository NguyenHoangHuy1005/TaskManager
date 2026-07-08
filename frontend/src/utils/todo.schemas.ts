import { z } from 'zod';

const recurrenceValues = ['none', 'daily', 'weekly', 'monthly', 'annually', 'weekday'] as const;

const baseTodoFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(99, 'Title cannot exceed 99 characters'),
  description: z
    .string()
    .trim()
    .max(500, 'Description cannot exceed 500 characters')
    .default(''),
  color: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  recurrence: z.enum(recurrenceValues).default('none'),
});

// Create: deadline is optional (user may not pick a date)
export const todoCreateFormSchema = baseTodoFormSchema.extend({
  deadline: z.string().trim().optional().or(z.literal('')),
});

// Edit: deadline is also optional
export const todoEditFormSchema = baseTodoFormSchema.extend({
  deadline: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .transform((value) => (value && value.length > 0 ? value : '')),
});

export type TodoCreateFormValues = z.infer<typeof todoCreateFormSchema>;
export type TodoEditFormValues = z.infer<typeof todoEditFormSchema>;