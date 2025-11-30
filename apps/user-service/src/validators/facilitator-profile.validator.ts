import { z } from 'zod';

/**
 * Schema for creating a facilitator profile
 */
export const createFacilitatorProfileSchema = z.object({
  body: z.object({
    nodalCenterId: z.string().uuid('Invalid nodal center ID').optional(),
    trainingCompleted: z.boolean().optional().default(false),
  }),
});

/**
 * Schema for updating a facilitator profile
 */
export const updateFacilitatorProfileSchema = z.object({
  body: z.object({
    nodalCenterId: z.string().uuid('Invalid nodal center ID').optional(),
    trainingCompleted: z.boolean().optional(),
  }),
});

/**
 * Schema for facilitator list filters
 */
export const facilitatorFilterSchema = z.object({
  query: z.object({
    nodalCenterId: z.string().uuid().optional(),
    trainingCompleted: z
      .string()
      .transform((val) => val === 'true')
      .optional(),
    page: z.string().transform(Number).pipe(z.number().int().positive()).optional(),
    limit: z.string().transform(Number).pipe(z.number().int().positive().max(100)).optional(),
  }),
});

// Type exports
export type CreateFacilitatorProfileInput = z.infer<typeof createFacilitatorProfileSchema>['body'];
export type UpdateFacilitatorProfileInput = z.infer<typeof updateFacilitatorProfileSchema>['body'];
export type FacilitatorFilterInput = z.infer<typeof facilitatorFilterSchema>['query'];
