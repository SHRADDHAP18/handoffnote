import { z } from 'zod';

const text = (max) => z.string().trim().max(max);

export const registerSchema = z.object({
  name: text(80).min(1, 'Name is required'),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .refine((p) => Buffer.byteLength(p) <= 72, 'Password must be at most 72 bytes'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

const date = z.string().date('Enter a valid date');

export const handoffSchema = z.object({
  title: text(120).min(1, 'Title is required'),
  startDate: date,
  endDate: date,
});

const link = z.string().trim().url('Links must be valid URLs')
  .refine((url) => /^https?:\/\//i.test(url), 'Links must start with http:// or https://');

// No defaults here: on PATCH, a missing field must stay untouched.
export const taskSchema = z.object({
  title: text(200).min(1, 'Task title is required'),
  owner: text(100).optional(),
  status: z.enum(['todo', 'in_progress', 'blocked', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  dueDate: date.nullable().optional(),
  nextStep: text(1000).optional(),
  blocker: text(1000).optional(),
  links: z.array(link).max(10).optional(),
});
