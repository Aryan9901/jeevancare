// Mock dependencies BEFORE imports
const mockSetupMFA = jest.fn();
const mockVerifyAndEnableMFA = jest.fn();
const mockDisableMFA = jest.fn();
const mockIsMFARequired = jest.fn();

jest.mock('../../services/mfa.service', () => {
  return {
    MFAService: jest.fn().mockImplementation(() => {
      return {
        setupMFA: mockSetupMFA,
        verifyAndEnableMFA: mockVerifyAndEnableMFA,
        disableMFA: mockDisableMFA,
        isMFARequired: mockIsMFARequired,
      };
    }),
  };
});

jest.mock('../../middleware/auth.middleware', () => ({
  authenticateToken: jest.fn((req, _res, next) => {
    req.user = {
      userId: 'user-123',
      email: 'doctor@test.com',
      role: 'doctor',
    };
    next();
  }),
}));

import request from 'supertest';
import express from 'express';
import mfaRoutes from '../mfa.routes';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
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
import { describe } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';

const app = express();
app.use(express.json());
app.use('/api/users/mfa', mfaRoutes);

describe('MFA Routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/users/mfa/setup', () => {
    it('should setup MFA and return secret and QR code', async () => {
      const mockResponse = {
        secret: 'JBSWY3DPEHPK3PXP',
        qrCodeUrl: 'data:image/png;base64,mockQRCode',
      };

      mockSetupMFA.mockResolvedValue(mockResponse);

      const response = await request(app).post('/api/users/mfa/setup').expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockResponse);
      expect(response.body.message).toContain('MFA setup initiated');
    });

    it('should return 400 if MFA setup fails', async () => {
      mockSetupMFA.mockRejectedValue(new Error('MFA is already enabled for this user'));

      const response = await request(app).post('/api/users/mfa/setup').expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('MFA_SETUP_FAILED');
      expect(response.body.error.message).toContain('MFA is already enabled');
    });
  });

  describe('POST /api/users/mfa/verify', () => {
    it('should verify token and enable MFA', async () => {
      mockVerifyAndEnableMFA.mockResolvedValue(true);

      const response = await request(app)
        .post('/api/users/mfa/verify')
        .send({ token: '123456' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('MFA enabled successfully');
    });

    it('should return 400 for invalid token format', async () => {
      const response = await request(app)
        .post('/api/users/mfa/verify')
        .send({ token: '12345' }) // Only 5 digits
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 for non-numeric token', async () => {
      const response = await request(app)
        .post('/api/users/mfa/verify')
        .send({ token: 'abcdef' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 if verification fails', async () => {
      mockVerifyAndEnableMFA.mockRejectedValue(new Error('Invalid MFA token'));

      const response = await request(app)
        .post('/api/users/mfa/verify')
        .send({ token: '123456' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('MFA_VERIFICATION_FAILED');
    });
  });

  describe('POST /api/users/mfa/disable', () => {
    it('should disable MFA with valid token', async () => {
      mockDisableMFA.mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/users/mfa/disable')
        .send({ token: '123456' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('MFA disabled successfully');
    });

    it('should return 400 for invalid token', async () => {
      mockDisableMFA.mockRejectedValue(new Error('Invalid MFA token'));

      const response = await request(app)
        .post('/api/users/mfa/disable')
        .send({ token: '123456' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('MFA_DISABLE_FAILED');
    });
  });

  describe('GET /api/users/mfa/status', () => {
    it('should return MFA status', async () => {
      mockIsMFARequired.mockResolvedValue(true);

      const response = await request(app).get('/api/users/mfa/status').expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.mfaEnabled).toBe(true);
    });

    it('should return false when MFA is not enabled', async () => {
      mockIsMFARequired.mockResolvedValue(false);

      const response = await request(app).get('/api/users/mfa/status').expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.mfaEnabled).toBe(false);
    });
  });
});
