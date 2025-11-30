// Mock dependencies BEFORE imports
const mockPrisma: any = {
  user: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  userProfile: {
    create: jest.fn(),
  },
  doctorProfile: {
    create: jest.fn(),
  },
  facilitatorProfile: {
    create: jest.fn(),
  },
  $transaction: jest.fn((callback: any) => callback(mockPrisma)),
};

const mockRedis = {
  set: jest.fn(),
  get: jest.fn(),
  delete: jest.fn(),
};

jest.mock('@aarogya/database', () => ({
  getPrismaClient: jest.fn(() => mockPrisma),
  RedisCache: {
    getInstance: jest.fn(() => mockRedis),
  },
}));

jest.mock('../../utils/password.util', () => ({
  hashPassword: jest.fn(),
  comparePassword: jest.fn(),
}));

import { AuthService } from '../auth.service';
import { hashPassword } from '../../utils/password.util';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Reset mock implementations
    mockPrisma.user.findFirst.mockReset();
    mockPrisma.user.findUnique.mockReset();
    mockPrisma.user.create.mockReset();
    mockPrisma.userProfile.create.mockReset();
    mockPrisma.doctorProfile.create.mockReset();
    mockPrisma.facilitatorProfile.create.mockReset();
    mockPrisma.$transaction.mockImplementation((callback: any) => callback(mockPrisma));
    mockRedis.set.mockReset();
    mockRedis.get.mockReset();
    mockRedis.delete.mockReset();

    authService = new AuthService();
  });

  describe('register', () => {
    const registerInput = {
      email: 'test@example.com',
      password: 'Password123!',
      role: 'patient' as const,
      firstName: 'John',
      lastName: 'Doe',
    };

    it('should register a new patient successfully', async () => {
      const mockUser = {
        id: 'user-123',
        email: registerInput.email,
        role: registerInput.role,
        isVerified: false,
        passwordHash: 'hashed-password',
      };

      mockPrisma.user.findFirst.mockResolvedValue(null);
      (hashPassword as jest.Mock).mockResolvedValue('hashed-password');
      mockPrisma.user.create.mockResolvedValue(mockUser);
      mockPrisma.userProfile.create.mockResolvedValue({});
      mockRedis.set.mockResolvedValue('OK');

      const result = await authService.register(registerInput);

      expect(result).toBeDefined();
      expect(result.user.id).toBe(mockUser.id);
      expect(result.user.email).toBe(mockUser.email);
      expect(result.tokens).toBeDefined();
      expect(result.tokens.accessToken).toBeDefined();
      expect(result.tokens.refreshToken).toBeDefined();
      expect(mockRedis.set).toHaveBeenCalled();
    });

    it('should register doctor role successfully', async () => {
      const doctorInput = { ...registerInput, role: 'doctor' as const };
      const mockUser = {
        id: 'user-123',
        email: doctorInput.email,
        role: doctorInput.role,
        isVerified: false,
        passwordHash: 'hashed-password',
      };

      mockPrisma.user.findFirst.mockResolvedValue(null);
      (hashPassword as jest.Mock).mockResolvedValue('hashed-password');
      mockPrisma.user.create.mockResolvedValue(mockUser);
      mockPrisma.userProfile.create.mockResolvedValue({});
      mockRedis.set.mockResolvedValue('OK');

      const result = await authService.register(doctorInput);

      expect(result.user.role).toBe('doctor');
      expect(mockPrisma.userProfile.create).toHaveBeenCalled();
    });

    it('should register facilitator role successfully', async () => {
      const facilitatorInput = { ...registerInput, role: 'facilitator' as const };
      const mockUser = {
        id: 'user-123',
        email: facilitatorInput.email,
        role: facilitatorInput.role,
        isVerified: false,
        passwordHash: 'hashed-password',
      };

      mockPrisma.user.findFirst.mockResolvedValue(null);
      (hashPassword as jest.Mock).mockResolvedValue('hashed-password');
      mockPrisma.user.create.mockResolvedValue(mockUser);
      mockPrisma.userProfile.create.mockResolvedValue({});
      mockRedis.set.mockResolvedValue('OK');

      const result = await authService.register(facilitatorInput);

      expect(result.user.role).toBe('facilitator');
      expect(mockPrisma.userProfile.create).toHaveBeenCalled();
    });

    it('should throw error if user already exists', async () => {
      mockPrisma.user.findFirst.mockResolvedValue({ id: 'existing-user' });

      await expect(authService.register(registerInput)).rejects.toThrow(
        'User with this email or phone already exists'
      );
    });

    it('should hash password before storing', async () => {
      const mockUser = {
        id: 'user-123',
        email: registerInput.email,
        role: registerInput.role,
        isVerified: false,
        passwordHash: 'hashed-password',
      };

      mockPrisma.user.findFirst.mockResolvedValue(null);
      (hashPassword as jest.Mock).mockResolvedValue('hashed-password');
      mockPrisma.user.create.mockResolvedValue(mockUser);
      mockPrisma.userProfile.create.mockResolvedValue({});
      mockRedis.set.mockResolvedValue('OK');

      await authService.register(registerInput);

      expect(hashPassword).toHaveBeenCalledWith(registerInput.password);
    });
  });

  describe('login', () => {
    const loginInput = {
      email: 'test@example.com',
      password: 'Password123!',
    };

    it('should login user successfully with valid credentials', async () => {
      const mockUser = {
        id: 'user-123',
        email: loginInput.email,
        role: 'patient',
        isVerified: true,
        passwordHash: 'hashed-password',
        profile: {
          firstName: 'John',
          lastName: 'Doe',
        },
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      const { comparePassword } = require('../../utils/password.util');
      (comparePassword as jest.Mock).mockResolvedValue(true);
      mockRedis.set.mockResolvedValue('OK');

      const result = await authService.login(loginInput);

      expect(result).toBeDefined();
      expect(result.user.id).toBe(mockUser.id);
      expect(result.user.email).toBe(mockUser.email);
      expect(result.tokens).toBeDefined();
      expect(mockRedis.set).toHaveBeenCalled();
    });

    it('should throw error if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(authService.login(loginInput)).rejects.toThrow('Invalid credentials');
    });

    it('should throw error if password is incorrect', async () => {
      const mockUser = {
        id: 'user-123',
        email: loginInput.email,
        passwordHash: 'hashed-password',
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      const { comparePassword } = require('../../utils/password.util');
      (comparePassword as jest.Mock).mockResolvedValue(false);

      await expect(authService.login(loginInput)).rejects.toThrow('Invalid credentials');
    });
  });

  describe('refreshToken', () => {
    it('should throw error for invalid refresh token', async () => {
      await expect(authService.refreshToken('invalid-token')).rejects.toThrow(
        'Invalid or expired refresh token'
      );
    });

    it('should throw error if refresh token not found in Redis', async () => {
      // Generate a valid token first
      const { generateRefreshToken } = require('../../utils/jwt.util');
      const validToken = generateRefreshToken({
        userId: 'user-123',
        email: 'test@example.com',
        role: 'patient',
      });

      mockRedis.get.mockResolvedValue(null);

      await expect(authService.refreshToken(validToken)).rejects.toThrow('Invalid refresh token');
    });
  });

  describe('logout', () => {
    it('should logout user successfully', async () => {
      const userId = 'user-123';
      mockRedis.delete.mockResolvedValue(1);

      await authService.logout(userId);

      expect(mockRedis.delete).toHaveBeenCalledWith(`refresh_token:${userId}`);
    });
  });

  describe('login with MFA', () => {
    const loginInput = {
      email: 'doctor@example.com',
      password: 'Password123!',
    };

    it('should require MFA for doctor with MFA enabled', async () => {
      const mockUser = {
        id: 'user-123',
        email: loginInput.email,
        role: 'doctor',
        isVerified: true,
        passwordHash: 'hashed-password',
        mfaEnabled: true,
        mfaSecret: 'JBSWY3DPEHPK3PXP',
        profile: {
          firstName: 'John',
          lastName: 'Doe',
        },
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      const { comparePassword } = require('../../utils/password.util');
      (comparePassword as jest.Mock).mockResolvedValue(true);
      mockRedis.set.mockResolvedValue('OK');

      const result = await authService.login(loginInput);

      expect(result.mfaRequired).toBe(true);
      expect(result.sessionId).toBeDefined();
      expect(result.message).toBe('MFA verification required');
      expect(mockRedis.set).toHaveBeenCalledWith(
        expect.stringContaining('mfa_pending:'),
        expect.any(String),
        300
      );
    });

    it('should require MFA for facilitator with MFA enabled', async () => {
      const mockUser = {
        id: 'user-123',
        email: loginInput.email,
        role: 'facilitator',
        isVerified: true,
        passwordHash: 'hashed-password',
        mfaEnabled: true,
        mfaSecret: 'JBSWY3DPEHPK3PXP',
        profile: {
          firstName: 'Jane',
          lastName: 'Smith',
        },
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      const { comparePassword } = require('../../utils/password.util');
      (comparePassword as jest.Mock).mockResolvedValue(true);
      mockRedis.set.mockResolvedValue('OK');

      const result = await authService.login(loginInput);

      expect(result.mfaRequired).toBe(true);
      expect(result.sessionId).toBeDefined();
    });

    it('should not require MFA for patient even with MFA enabled', async () => {
      const mockUser = {
        id: 'user-123',
        email: loginInput.email,
        role: 'patient',
        isVerified: true,
        passwordHash: 'hashed-password',
        mfaEnabled: true,
        mfaSecret: 'JBSWY3DPEHPK3PXP',
        profile: {
          firstName: 'John',
          lastName: 'Patient',
        },
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      const { comparePassword } = require('../../utils/password.util');
      (comparePassword as jest.Mock).mockResolvedValue(true);
      mockRedis.set.mockResolvedValue('OK');

      const result = await authService.login(loginInput);

      expect(result.mfaRequired).toBeUndefined();
      expect(result.user).toBeDefined();
      expect(result.tokens).toBeDefined();
    });

    it('should not require MFA for doctor with MFA disabled', async () => {
      const mockUser = {
        id: 'user-123',
        email: loginInput.email,
        role: 'doctor',
        isVerified: true,
        passwordHash: 'hashed-password',
        mfaEnabled: false,
        mfaSecret: null,
        profile: {
          firstName: 'John',
          lastName: 'Doctor',
        },
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      const { comparePassword } = require('../../utils/password.util');
      (comparePassword as jest.Mock).mockResolvedValue(true);
      mockRedis.set.mockResolvedValue('OK');

      const result = await authService.login(loginInput);

      expect(result.mfaRequired).toBeUndefined();
      expect(result.user).toBeDefined();
      expect(result.tokens).toBeDefined();
    });
  });

  describe('verifyMFAAndLogin', () => {
    it('should complete login after successful MFA verification', async () => {
      const sessionId = 'user-123_1234567890';
      const mfaToken = '123456';
      const sessionData = {
        userId: 'user-123',
        email: 'doctor@example.com',
        role: 'doctor',
      };

      const mockUser = {
        id: 'user-123',
        email: 'doctor@example.com',
        role: 'doctor',
        isVerified: true,
        mfaEnabled: true,
        mfaSecret: 'JBSWY3DPEHPK3PXP',
        profile: {
          firstName: 'John',
          lastName: 'Doe',
        },
      };

      mockRedis.get.mockResolvedValue(JSON.stringify(sessionData));
      mockRedis.delete.mockResolvedValue(1);
      mockRedis.set.mockResolvedValue('OK');
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      // Mock MFA service
      const { MFAService } = require('../mfa.service');
      MFAService.prototype.verifyMFAToken = jest.fn().mockResolvedValue(true);

      const result = await authService.verifyMFAAndLogin(sessionId, mfaToken);

      expect(result.user).toBeDefined();
      expect(result.user.id).toBe('user-123');
      expect(result.tokens).toBeDefined();
      expect(mockRedis.delete).toHaveBeenCalledWith(`mfa_pending:${sessionId}`);
    });

    it('should throw error for invalid session', async () => {
      mockRedis.get.mockResolvedValue(null);

      await expect(authService.verifyMFAAndLogin('invalid-session', '123456')).rejects.toThrow(
        'Invalid or expired MFA session'
      );
    });

    it('should throw error for invalid MFA token', async () => {
      const sessionId = 'user-123_1234567890';
      const sessionData = {
        userId: 'user-123',
        email: 'doctor@example.com',
        role: 'doctor',
      };

      mockRedis.get.mockResolvedValue(JSON.stringify(sessionData));

      // Mock MFA service to return false
      const { MFAService } = require('../mfa.service');
      MFAService.prototype.verifyMFAToken = jest.fn().mockResolvedValue(false);

      await expect(authService.verifyMFAAndLogin(sessionId, '999999')).rejects.toThrow(
        'Invalid MFA token'
      );
    });
  });
});
