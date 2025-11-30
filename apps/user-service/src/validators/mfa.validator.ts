import { z } from 'zod';

// Verify MFA token schema
export const verifyMFATokenSchema = z.object({
  token: z
    .string()
    .length(6, 'MFA token must be 6 digits')
    .regex(/^\d{6}$/, 'MFA token must contain only digits'),
});

export type VerifyMFATokenInput = z.infer<typeof verifyMFATokenSchema>;

// Disable MFA schema
export const disableMFASchema = z.object({
  token: z
    .string()
    .length(6, 'MFA token must be 6 digits')
    .regex(/^\d{6}$/, 'MFA token must contain only digits'),
});

export type DisableMFAInput = z.infer<typeof disableMFASchema>;

// Verify MFA and login schema
export const verifyMFALoginSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  token: z
    .string()
    .length(6, 'MFA token must be 6 digits')
    .regex(/^\d{6}$/, 'MFA token must contain only digits'),
});

export type VerifyMFALoginInput = z.infer<typeof verifyMFALoginSchema>;
