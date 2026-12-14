import { z } from 'zod';

export const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });

export const eventSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10),
  categoryId: z.coerce.number().int().positive(),
  startAt: z.coerce.date(),
  location: z.string().trim().min(2).max(160),
  modality: z.enum(['PRESENCIAL', 'VIRTUAL', 'HIBRIDO']),
  capacity: z.coerce.number().int().min(1).max(5000),
  status: z.enum(['DRAFT', 'PUBLISHED', 'CANCELLED', 'FINISHED']),
  organizer: z.string().trim().max(120).optional().transform((v) => v || null),
  audience: z.string().trim().max(160).optional().transform((v) => v || null),
  durationMinutes: z.preprocess((v) => (v === '' || v == null ? undefined : v), z.coerce.number().int().min(15).max(1440).optional()).transform((v) => v ?? null),
});

export const participantSchema = z.object({
  name: z.string().trim().min(3).max(120),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['STUDENT', 'TEACHER']),
});

export const registrationSchema = z.object({ eventId: z.coerce.number().int().positive() });
