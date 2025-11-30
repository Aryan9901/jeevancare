// Mock dependencies BEFORE imports
const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

jest.mock('@aarogya/database', () => ({
  getPrismaClient: jest.fn(() => mockPrisma),
}));

jest.mock('speakeasy');
jest.mock('qrcode');

import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';
import { MFAService } from '../mfa.service';
import * as speakeasy from 'speakeasy';

describe('MFAService', () => {
  let mfaService: MFAService;

  beforeEach(() => {
    mfaService = new MFAService();
    jest.clearAllMocks();
  });

  describe('setupMFA', () => {
    it('should generate MFA secret and QR code for user', async () => {
      const userId = 'user-123';
      const mockUser = {
        id: userId,
        email: 'doctor@test.com',
        role: 'doctor',
        mfaEnabled: false,
        mfaSecret: null,
        profile: { firstName: 'John', lastName: 'Doe' },
      };

      const mockSecret = {
        base32: 'JBSWY3DPEHPK3PXP',
        otpauth_url:
          'otpauth://totp/Aarogya%20Connect:doctor@test.com?secret=JBSWY3DPEHPK3PXP&issuer=Aarogya%20Connect',
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.user.update.mockResolvedValue({ ...mockUser, mfaSecret: mockSecret.base32 });
      (speakeasy.generateSecret as jest.Mock).mockReturnValue(mockSecret);

      const QRCode = require('qrcode');
      QRCode.toDataURL = jest.fn().mockResolvedValue('data:image/png;base64,mockQRCode');

      const result = await mfaService.setupMFA(userId);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
        include: { profile: true },
      });

      expect(speakeasy.generateSecret).toHaveBeenCalledWith({
        name: `Aarogya Connect (${mockUser.email})`,
        issuer: 'Aarogya Connect',
        length: 32,
      });

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: { mfaSecret: mockSecret.base32 },
      });

      expect(result).toEqual({
        secret: mockSecret.base32,
        qrCodeUrl: 'data:image/png;base64,mockQRCode',
      });
    });

    it('should throw error if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(mfaService.setupMFA('invalid-user')).rejects.toThrow('User not found');
    });

    it('should throw error if MFA is already enabled', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'doctor@test.com',
        mfaEnabled: true,
        mfaSecret: 'EXISTING_SECRET',
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(mfaService.setupMFA('user-123')).rejects.toThrow(
        'MFA is already enabled for this user'
      );
    });
  });

  describe('verifyAndEnableMFA', () => {
    it('should verify token and enable MFA', async () => {
      const userId = 'user-123';
      const token = '123456';
      const mockUser = {
        id: userId,
        email: 'doctor@test.com',
        mfaEnabled: false,
        mfaSecret: 'JBSWY3DPEHPK3PXP',
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.user.update.mockResolvedValue({ ...mockUser, mfaEnabled: true });
      (speakeasy.totp.verify as jest.Mock).mockReturnValue(true);

      const result = await mfaService.verifyAndEnableMFA(userId, token);

      expect(speakeasy.totp.verify).toHaveBeenCalledWith({
        secret: mockUser.mfaSecret,
        encoding: 'base32',
        token,
        window: 2,
      });

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: { mfaEnabled: true },
      });

      expect(result).toBe(true);
    });

    it('should throw error if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(mfaService.verifyAndEnableMFA('invalid-user', '123456')).rejects.toThrow(
        'User not found'
      );
    });

    it('should throw error if MFA setup not initiated', async () => {
      const mockUser = {
        id: 'user-123',
        mfaEnabled: false,
        mfaSecret: null,
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(mfaService.verifyAndEnableMFA('user-123', '123456')).rejects.toThrow(
        'MFA setup not initiated. Please call setup endpoint first'
      );
    });

    it('should throw error if token is invalid', async () => {
      const mockUser = {
        id: 'user-123',
        mfaEnabled: false,
        mfaSecret: 'JBSWY3DPEHPK3PXP',
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      (speakeasy.totp.verify as jest.Mock).mockReturnValue(false);

      await expect(mfaService.verifyAndEnableMFA('user-123', '123456')).rejects.toThrow(
        'Invalid MFA token'
      );
    });
  });

  describe('verifyMFAToken', () => {
    it('should verify MFA token successfully', async () => {
      const userId = 'user-123';
      const token = '123456';
      const mockUser = {
        id: userId,
        mfaEnabled: true,
        mfaSecret: 'JBSWY3DPEHPK3PXP',
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      (speakeasy.totp.verify as jest.Mock).mockReturnValue(true);

      const result = await mfaService.verifyMFAToken(userId, token);

      expect(result).toBe(true);
      expect(speakeasy.totp.verify).toHaveBeenCalledWith({
        secret: mockUser.mfaSecret,
        encoding: 'base32',
        token,
        window: 2,
      });
    });

    it('should return false for invalid token', async () => {
      const mockUser = {
        id: 'user-123',
        mfaEnabled: true,
        mfaSecret: 'JBSWY3DPEHPK3PXP',
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      (speakeasy.totp.verify as jest.Mock).mockReturnValue(false);

      const result = await mfaService.verifyMFAToken('user-123', '999999');

      expect(result).toBe(false);
    });

    it('should throw error if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(mfaService.verifyMFAToken('invalid-user', '123456')).rejects.toThrow(
        'User not found'
      );
    });

    it('should throw error if MFA is not enabled', async () => {
      const mockUser = {
        id: 'user-123',
        mfaEnabled: false,
        mfaSecret: null,
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(mfaService.verifyMFAToken('user-123', '123456')).rejects.toThrow(
        'MFA is not enabled for this user'
      );
    });
  });

  describe('disableMFA', () => {
    it('should disable MFA after verifying token', async () => {
      const userId = 'user-123';
      const token = '123456';
      const mockUser = {
        id: userId,
        mfaEnabled: true,
        mfaSecret: 'JBSWY3DPEHPK3PXP',
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      (speakeasy.totp.verify as jest.Mock).mockReturnValue(true);
      mockPrisma.user.update.mockResolvedValue({
        ...mockUser,
        mfaEnabled: false,
        mfaSecret: null,
      });

      await mfaService.disableMFA(userId, token);

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: {
          mfaEnabled: false,
          mfaSecret: null,
        },
      });
    });

    it('should throw error if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(mfaService.disableMFA('invalid-user', '123456')).rejects.toThrow(
        'User not found'
      );
    });

    it('should throw error if MFA is not enabled', async () => {
      const mockUser = {
        id: 'user-123',
        mfaEnabled: false,
        mfaSecret: null,
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(mfaService.disableMFA('user-123', '123456')).rejects.toThrow(
        'MFA is not enabled for this user'
      );
    });

    it('should throw error if token is invalid', async () => {
      const mockUser = {
        id: 'user-123',
        mfaEnabled: true,
        mfaSecret: 'JBSWY3DPEHPK3PXP',
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      (speakeasy.totp.verify as jest.Mock).mockReturnValue(false);

      await expect(mfaService.disableMFA('user-123', '123456')).rejects.toThrow(
        'Invalid MFA token'
      );
    });
  });

  describe('isMFARequired', () => {
    it('should return true for doctor with MFA enabled', async () => {
      const mockUser = {
        id: 'user-123',
        mfaEnabled: true,
        role: 'doctor',
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await mfaService.isMFARequired('user-123');

      expect(result).toBe(true);
    });

    it('should return true for facilitator with MFA enabled', async () => {
      const mockUser = {
        id: 'user-123',
        mfaEnabled: true,
        role: 'facilitator',
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await mfaService.isMFARequired('user-123');

      expect(result).toBe(true);
    });

    it('should return false for patient with MFA enabled', async () => {
      const mockUser = {
        id: 'user-123',
        mfaEnabled: true,
        role: 'patient',
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await mfaService.isMFARequired('user-123');

      expect(result).toBe(false);
    });

    it('should return false for doctor with MFA disabled', async () => {
      const mockUser = {
        id: 'user-123',
        mfaEnabled: false,
        role: 'doctor',
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await mfaService.isMFARequired('user-123');

      expect(result).toBe(false);
    });

    it('should throw error if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(mfaService.isMFARequired('invalid-user')).rejects.toThrow('User not found');
    });
  });
});
