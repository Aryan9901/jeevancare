import { z } from 'zod';

// Appointment status enum
const appointmentStatusEnum = z.enum([
  'scheduled',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
]);

export const createAppointmentSchema = z.object({
  body: z.object({
    patientId: z.string().uuid('Invalid patient ID format'),
    doctorId: z.string().uuid('Invalid doctor ID format'),
    facilitatorId: z.string().uuid('Invalid facilitator ID format').optional(),
    nodalCenterId: z.string().uuid('Invalid nodal center ID format').optional(),
    scheduledTime: z.string().datetime('Invalid datetime format. Use ISO 8601 format'),
    durationMinutes: z.number().int().min(15).max(120).optional().default(30),
  }),
});

export const getAppointmentByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid appointment ID format'),
  }),
});

export const getAppointmentsSchema = z.object({
  query: z.object({
    patientId: z.string().uuid('Invalid patient ID format').optional(),
    doctorId: z.string().uuid('Invalid doctor ID format').optional(),
    facilitatorId: z.string().uuid('Invalid facilitator ID format').optional(),
    nodalCenterId: z.string().uuid('Invalid nodal center ID format').optional(),
    status: appointmentStatusEnum.optional(),
    startDate: z.string().datetime('Invalid start date format').optional(),
    endDate: z.string().datetime('Invalid end date format').optional(),
  }),
});

export const getAppointmentsByDoctorSchema = z.object({
  params: z.object({
    doctorId: z.string().uuid('Invalid doctor ID format'),
  }),
  query: z.object({
    status: appointmentStatusEnum.optional(),
    startDate: z.string().datetime('Invalid start date format').optional(),
    endDate: z.string().datetime('Invalid end date format').optional(),
  }),
});

export const getAppointmentsByPatientSchema = z.object({
  params: z.object({
    patientId: z.string().uuid('Invalid patient ID format'),
  }),
  query: z.object({
    status: appointmentStatusEnum.optional(),
    startDate: z.string().datetime('Invalid start date format').optional(),
    endDate: z.string().datetime('Invalid end date format').optional(),
  }),
});

export const updateAppointmentSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid appointment ID format'),
  }),
  body: z.object({
    scheduledTime: z.string().datetime('Invalid datetime format. Use ISO 8601 format').optional(),
    durationMinutes: z.number().int().min(15).max(120).optional(),
    status: appointmentStatusEnum.optional(),
    cancellationReason: z.string().max(500).optional(),
  }),
});

export const cancelAppointmentSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid appointment ID format'),
  }),
  body: z.object({
    cancellationReason: z.string().max(500).optional(),
  }),
});

export const getUpcomingRemindersSchema = z.object({
  query: z.object({
    hoursAhead: z.string().regex(/^\d+$/, 'Hours ahead must be a positive integer').optional(),
  }),
});

export const markReminderSentSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid appointment ID format'),
  }),
});

export const getDoctorStatsSchema = z.object({
  params: z.object({
    doctorId: z.string().uuid('Invalid doctor ID format'),
  }),
  query: z.object({
    startDate: z.string().datetime('Invalid start date format').optional(),
    endDate: z.string().datetime('Invalid end date format').optional(),
  }),
});
