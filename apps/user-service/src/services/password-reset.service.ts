import { getPrismaClient } from '@aarogya/database';
import { RedisCache } from '@aarogya/database';
import { hashPassword } from '../utils/password.util';
import crypto from 'crypto';

const prisma = getPrismaClient();
const redis = RedisCache.getInstance();

const RESET_TOKEN_PREFIX = 'password_reset:';
const RESET_TOKEN_TTL = 15 * 60; // 15 minutes in seconds
const VERIFICATION_CODE_PREFIX = 'verification_code:';
const VERIFICATION_CODE_TTL = 10 * 60; // 10 minutes in seconds

export class PasswordResetService {
  /**
   * Generate a random 6-digit verification code
   */
  private generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Generate a secure reset token
   */
  private generateResetToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Initiate password reset flow
   * @param email - User email
   * @returns Reset token and verification code (in production, these would be sent via email/SMS)
   */
  async initiatePasswordReset(email: string) {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, phone: true },
    });

    if (!user) {
      // Don't reveal if user exists for security
      throw new Error('If the email exists, a reset code has been sent');
    }

    // Generate reset token and verification code
    const resetToken = this.generateResetToken();
    const verificationCode = this.generateVerificationCode();

    // Store reset token in Redis with user ID
    await redis.set(
      `${RESET_TOKEN_PREFIX}${resetToken}`,
      JSON.stringify({ userId: user.id, email: user.email }),
      RESET_TOKEN_TTL
    );

    // Store verification code in Redis
    await redis.set(
      `${VERIFICATION_CODE_PREFIX}${user.id}`,
      verificationCode,
      VERIFICATION_CODE_TTL
    );

    // In production, send verification code via email/SMS
    // For now, return it for testing purposes
    return {
      resetToken,
      verificationCode, // Remove this in production
      message: 'Verification code sent to your email/phone',
    };
  }

  /**
   * Verify the reset code
   * @param resetToken - Reset token
   * @param verificationCode - Verification code
   * @returns Success status
   */
  async verifyResetCode(resetToken: string, verificationCode: string) {
    // Get reset token data from Redis
    const resetData = await redis.get<string>(`${RESET_TOKEN_PREFIX}${resetToken}`);

    if (!resetData) {
      throw new Error('Invalid or expired reset token');
    }

    const { userId } = JSON.parse(resetData);

    // Get stored verification code
    const storedCode = await redis.get<string>(`${VERIFICATION_CODE_PREFIX}${userId}`);

    if (!storedCode || storedCode !== verificationCode) {
      throw new Error('Invalid verification code');
    }

    // Mark token as verified by updating its value
    await redis.set(
      `${RESET_TOKEN_PREFIX}${resetToken}`,
      JSON.stringify({ userId, verified: true }),
      RESET_TOKEN_TTL
    );

    return {
      message: 'Verification successful',
      resetToken,
    };
  }

  /**
   * Complete password reset
   * @param resetToken - Reset token
   * @param newPassword - New password
   */
  async resetPassword(resetToken: string, newPassword: string) {
    // Get reset token data from Redis
    const resetData = await redis.get<string>(`${RESET_TOKEN_PREFIX}${resetToken}`);

    if (!resetData) {
      throw new Error('Invalid or expired reset token');
    }

    const { userId, verified } = JSON.parse(resetData);

    if (!verified) {
      throw new Error('Reset token not verified. Please verify the code first');
    }

    // Hash new password
    const passwordHash = await hashPassword(newPassword);

    // Update user password
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    // Delete reset token and verification code from Redis
    await redis.delete(`${RESET_TOKEN_PREFIX}${resetToken}`);
    await redis.delete(`${VERIFICATION_CODE_PREFIX}${userId}`);

    return {
      message: 'Password reset successful',
    };
  }

  /**
   * Resend verification code
   * @param resetToken - Reset token
   * @returns New verification code
   */
  async resendVerificationCode(resetToken: string) {
    // Get reset token data from Redis
    const resetData = await redis.get<string>(`${RESET_TOKEN_PREFIX}${resetToken}`);

    if (!resetData) {
      throw new Error('Invalid or expired reset token');
    }

    const { userId } = JSON.parse(resetData);

    // Generate new verification code
    const verificationCode = this.generateVerificationCode();

    // Store new verification code in Redis
    await redis.set(
      `${VERIFICATION_CODE_PREFIX}${userId}`,
      verificationCode,
      VERIFICATION_CODE_TTL
    );

    // In production, send verification code via email/SMS
    return {
      verificationCode, // Remove this in production
      message: 'New verification code sent',
    };
  }
}
