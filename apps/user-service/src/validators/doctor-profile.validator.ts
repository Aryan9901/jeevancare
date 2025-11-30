import { z } from 'zod';

/**
 * Schema for creating a doctor profile
 */
export const createDoctorProfileSchema = z.object({
  body: z.object({
    specialization: z.string().min(2, 'Specialization must be at least 2 characters'),
    licenseNumber: z.string().min(5, 'License number must be at least 5 characters'),
    qualifications: z.array(
      z.object({
        degree: z.string(),
        institution: z.string(),
        year: z.number().int().min(1950).max(new Date().getFullYear()),
      })
    ),
    experienceYears: z.number().int().min(0).max(70),
    languages: z.array(z.string()).min(1, 'At least one language is required'),
    consultationFee: z.number().positive('Consultation fee must be positive'),
  }),
});

/**
 * Schema for updating a doctor profile
 */
export const updateDoctorProfileSchema = z.object({
  body: z.object({
    specialization: z.string().min(2).optional(),
    licenseNumber: z.string().min(5).optional(),
    qualifications: z
      .array(
        z.object({
          degree: z.string(),
          institution: z.string(),
          year: z.number().int().min(1950).max(new Date().getFullYear()),
        })
      )
      .optional(),
    experienceYears: z.number().int().min(0).max(70).optional(),
    languages: z.array(z.string()).min(1).optional(),
    consultationFee: z.number().positive().optional(),
  }),
});

/**
 * Schema for doctor list filters
 */
export const doctorFilterSchema = z.object({
  query: z.object({
    specialization: z.string().optional(),
    language: z.string().optional(),
    page: z.string().transform(Number).pipe(z.number().int().positive()).optional(),
    limit: z.string().transform(Number).pipe(z.number().int().positive().max(100)).optional(),
  }),
});

/**
 * Schema for setting doctor availability
 */
export const setAvailabilitySchema = z.object({
  body: z.object({
    availability: z.array(
      z.object({
        dayOfWeek: z.number().int().min(0).max(6),
        startTime: z
          .string()
          .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'),
        endTime: z
          .string()
          .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'),
        slotDurationMinutes: z.number().int().positive().optional(),
      })
    ),
  }),
});

/**
 * Schema for updating availability status
 */
export const updateAvailabilityStatusSchema = z.object({
  body: z.object({
    isActive: z.boolean(),
  }),
  params: z.object({
    availabilityId: z.string().uuid(),
  }),
});

// Type exports
export type CreateDoctorProfileInput = z.infer<typeof createDoctorProfileSchema>['body'];
export type UpdateDoctorProfileInput = z.infer<typeof updateDoctorProfileSchema>['body'];
export type DoctorFilterInput = z.infer<typeof doctorFilterSchema>['query'];
export type SetAvailabilityInput = z.infer<typeof setAvailabilitySchema>['body'];
export type UpdateAvailabilityStatusInput = z.infer<typeof updateAvailabilityStatusSchema>['body'];
