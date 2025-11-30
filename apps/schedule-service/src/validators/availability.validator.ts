import { z } from 'zod';

// Time format validation (HH:MM)
const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;

export const setAvailabilitySchema = z.object({
  body: z
    .object({
      dayOfWeek: z.number().int().min(0).max(6),
      startTime: z.string().regex(timeRegex, 'Invalid time format. Use HH:MM'),
      endTime: z.string().regex(timeRegex, 'Invalid time format. Use HH:MM'),
      slotDurationMinutes: z.number().int().min(15).max(120).optional().default(30),
      isActive: z.boolean().optional().default(true),
    })
    .refine(
      (data: { startTime: string; endTime: string }) => {
        // Validate that endTime is after startTime
        const [startHour, startMin] = data.startTime.split(':').map(Number);
        const [endHour, endMin] = data.endTime.split(':').map(Number);
        const startMinutes = startHour * 60 + startMin;
        const endMinutes = endHour * 60 + endMin;
        return endMinutes > startMinutes;
      },
      {
        message: 'End time must be after start time',
        path: ['endTime'],
      }
    ),
});

export const updateAvailabilitySchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    dayOfWeek: z.number().int().min(0).max(6).optional(),
    startTime: z.string().regex(timeRegex, 'Invalid time format. Use HH:MM').optional(),
    endTime: z.string().regex(timeRegex, 'Invalid time format. Use HH:MM').optional(),
    slotDurationMinutes: z.number().int().min(15).max(120).optional(),
    isActive: z.boolean().optional(),
  }),
});

export const getAvailabilitySchema = z.object({
  params: z.object({
    doctorId: z.string().uuid(),
  }),
});

export const getAvailableSlotsSchema = z.object({
  params: z.object({
    doctorId: z.string().uuid(),
  }),
  query: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format. Use YYYY-MM-DD'),
  }),
});

export const deleteAvailabilitySchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});
