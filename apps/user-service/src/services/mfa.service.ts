import { getPrismaClient } from '@aarogya/database';
import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';

const prisma = getPrismaClient();

export interface MFASetupResponse {
  secret: string;
  qrCodeUrl: string;
  backupCodes?: string[];
}

export class MFAService {
  /**
   * Generate MFA secret and QR code for user
   * @param userId - User ID
   * @returns MFA setup data including secret and QR code
   */
  async setupMFA(userId: string): Promise<MFASetupResponse> {
    // Get user
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Check if MFA is already enabled
    if (user.mfaEnabled) {
      throw new Error('MFA is already enabled for this user');
    }

    // Generate secret
    const secret = speakeasy.generateSecret({
      name: `Aarogya Connect (${user.email})`,
      issuer: 'Aarogya Connect',
      length: 32,
    });

    // Store the secret temporarily (not enabled yet)
    await prisma.user.update({
      where: { id: userId },
      data: {
        mfaSecret: secret.base32,
      },
    });

    // Generate QR code
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url || '');

    return {
      secret: secret.base32,
      qrCodeUrl,
    };
  }

  /**
   * Verify MFA token and enable MFA for user
   * @param userId - User ID
   * @param token - 6-digit TOTP token
   * @returns Success status
   */
  async verifyAndEnableMFA(userId: string, token: string): Promise<boolean> {
    // Get user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (!user.mfaSecret) {
      throw new Error('MFA setup not initiated. Please call setup endpoint first');
    }

    // Verify token
    const isValid = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token,
      window: 2, // Allow 2 time steps before and after for clock skew
    });

    if (!isValid) {
      throw new Error('Invalid MFA token');
    }

    // Enable MFA
    await prisma.user.update({
      where: { id: userId },
      data: {
        mfaEnabled: true,
      },
    });

    return true;
  }

  /**
   * Verify MFA token during login
   * @param userId - User ID
   * @param token - 6-digit TOTP token
   * @returns Verification result
   */
  async verifyMFAToken(userId: string, token: string): Promise<boolean> {
    // Get user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (!user.mfaEnabled || !user.mfaSecret) {
      throw new Error('MFA is not enabled for this user');
    }

    // Verify token
    const isValid = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token,
      window: 2,
    });

    return isValid;
  }

  /**
   * Disable MFA for user
   * @param userId - User ID
   * @param token - 6-digit TOTP token for verification
   */
  async disableMFA(userId: string, token: string): Promise<void> {
    // Get user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (!user.mfaEnabled) {
      throw new Error('MFA is not enabled for this user');
    }

    // Verify token before disabling
    const isValid = await this.verifyMFAToken(userId, token);
    if (!isValid) {
      throw new Error('Invalid MFA token');
    }

    // Disable MFA and clear secret
    await prisma.user.update({
      where: { id: userId },
      data: {
        mfaEnabled: false,
        mfaSecret: null,
      },
    });
  }

  /**
   * Check if user requires MFA
   * @param userId - User ID
   * @returns Whether MFA is required
   */
  async isMFARequired(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { mfaEnabled: true, role: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // MFA is required for doctors and facilitators if enabled
    return user.mfaEnabled && (user.role === 'doctor' || user.role === 'facilitator');
  }
}
