import { z } from 'zod';

// Update profile schema
export const updateProfileSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    dateOfBirth: z.string().datetime().optional(),
    gender: z.enum(['male', 'female', 'other']).optional(),
    languagePreference: z.string().min(2).max(10).optional(),
    phone: z.string().min(10).max(20).optional(),
    address: z
      .object({
        street: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        country: z.string().optional(),
        postalCode: z.string().optional(),
      })
      .optional(),
  }),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>['body'];

// Change password schema
export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(8),
    newPassword: z
      .string()
      .min(8)
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
      ),
  }),
});

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>['body'];

// Forgot password schema
export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email(),
  }),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>['body'];

// Verify reset code schema
export const verifyResetCodeSchema = z.object({
  body: z.object({
    resetToken: z.string().min(1),
    verificationCode: z.string().length(6),
  }),
});

export type VerifyResetCodeInput = z.infer<typeof verifyResetCodeSchema>['body'];

// Reset password schema
export const resetPasswordSchema = z.object({
  body: z.object({
    resetToken: z.string().min(1),
    newPassword: z
      .string()
      .min(8)
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
      ),
  }),
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>['body'];

// Resend verification code schema
export const resendVerificationCodeSchema = z.object({
  body: z.object({
    resetToken: z.string().min(1),
  }),
});

export type ResendVerificationCodeInput = z.infer<typeof resendVerificationCodeSchema>['body'];
