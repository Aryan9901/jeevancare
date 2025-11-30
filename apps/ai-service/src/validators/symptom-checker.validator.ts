import { z } from 'zod';

export const patientContextSchema = z.object({
  age: z.number().min(0).max(150),
  gender: z.enum(['male', 'female', 'other']),
  medicalHistory: z.array(z.string()).optional(),
  currentMedications: z.array(z.string()).optional(),
});

export const startSessionSchema = z.object({
  patientId: z.string().uuid(),
  patientContext: patientContextSchema,
});

export const respondSchema = z.object({
  sessionId: z.string().uuid(),
  response: z.string().min(1).max(1000),
});

export const sessionIdSchema = z.object({
  sessionId: z.string().uuid(),
});

export type StartSessionInput = z.infer<typeof startSessionSchema>;
export type RespondInput = z.infer<typeof respondSchema>;
export type SessionIdInput = z.infer<typeof sessionIdSchema>;
