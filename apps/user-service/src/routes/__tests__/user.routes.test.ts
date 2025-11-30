import request from 'supertest';
import express from 'express';
import { getPrismaClient } from '@aarogya/database';
import userRoutes from '../user.routes';
import { generateAccessToken } from '../../utils/jwt.util';
import { hashPassword } from '../../utils/password.util';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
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
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { describe } from 'node:test';

const app = express();
app.use(express.json());
app.use('/api/users', userRoutes);

const prisma = getPrismaClient();

describe('User Routes - Profile Management', () => {
  let testUserId: string;
  let testUserToken: string;
  let doctorUserId: string;

  beforeAll(async () => {
    // Create test patient user
    const passwordHash = await hashPassword('Test@1234');
    const testUser = await prisma.user.create({
      data: {
        email: 'testuser@example.com',
        passwordHash,
        role: 'patient',
        isVerified: true,
      },
    });

    await prisma.userProfile.create({
      data: {
        userId: testUser.id,
        firstName: 'Test',
        lastName: 'User',
        languagePreference: 'en',
      },
    });

    testUserId = testUser.id;
    testUserToken = generateAccessToken({
      userId: testUser.id,
      email: testUser.email,
      role: testUser.role,
    });

    // Create test doctor user
    const doctorUser = await prisma.user.create({
      data: {
        email: 'doctor@example.com',
        passwordHash,
        role: 'doctor',
        isVerified: true,
      },
    });

    await prisma.userProfile.create({
      data: {
        userId: doctorUser.id,
        firstName: 'Dr.',
        lastName: 'Smith',
        languagePreference: 'en',
      },
    });

    doctorUserId = doctorUser.id;
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.userProfile.deleteMany({
      where: { userId: { in: [testUserId, doctorUserId] } },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [testUserId, doctorUserId] } },
    });
    await prisma.$disconnect();
  });

  describe('GET /api/users/profile', () => {
    it('should return user profile when authenticated', async () => {
      const response = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${testUserToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id', testUserId);
      expect(response.body.data).toHaveProperty('email', 'testuser@example.com');
      expect(response.body.data).toHaveProperty('profile');
      expect(response.body.data.profile).toHaveProperty('firstName', 'Test');
      expect(response.body.data).not.toHaveProperty('passwordHash');
      expect(response.body.data).not.toHaveProperty('mfaSecret');
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app).get('/api/users/profile');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('TOKEN_MISSING');
    });

    it('should return 401 with invalid token', async () => {
      const response = await request(app)
        .get('/api/users/profile')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('TOKEN_INVALID');
    });
  });

  describe('PUT /api/users/profile', () => {
    it('should update user profile when authenticated', async () => {
      const updateData = {
        firstName: 'Updated',
        lastName: 'Name',
        languagePreference: 'hi',
        gender: 'male',
      };

      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${testUserToken}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('firstName', 'Updated');
      expect(response.body.data).toHaveProperty('lastName', 'Name');
      expect(response.body.data).toHaveProperty('languagePreference', 'hi');
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app).put('/api/users/profile').send({
        firstName: 'Test',
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should validate input data', async () => {
      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${testUserToken}`)
        .send({
          gender: 'invalid-gender',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/users/change-password', () => {
    it('should change password when current password is correct', async () => {
      const response = await request(app)
        .post('/api/users/change-password')
        .set('Authorization', `Bearer ${testUserToken}`)
        .send({
          currentPassword: 'Test@1234',
          newPassword: 'NewTest@1234',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Password changed successfully');

      // Change it back for other tests
      await request(app)
        .post('/api/users/change-password')
        .set('Authorization', `Bearer ${testUserToken}`)
        .send({
          currentPassword: 'NewTest@1234',
          newPassword: 'Test@1234',
        });
    });

    it('should return 400 when current password is incorrect', async () => {
      const response = await request(app)
        .post('/api/users/change-password')
        .set('Authorization', `Bearer ${testUserToken}`)
        .send({
          currentPassword: 'WrongPassword@123',
          newPassword: 'NewTest@1234',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_PASSWORD');
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app).post('/api/users/change-password').send({
        currentPassword: 'Test@1234',
        newPassword: 'NewTest@1234',
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should validate password strength', async () => {
      const response = await request(app)
        .post('/api/users/change-password')
        .set('Authorization', `Bearer ${testUserToken}`)
        .send({
          currentPassword: 'Test@1234',
          newPassword: 'weak',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});

describe('User Routes - Password Reset Flow', () => {
  let testUserId: string;
  let testUserEmail: string;

  beforeAll(async () => {
    const passwordHash = await hashPassword('Test@1234');
    const testUser = await prisma.user.create({
      data: {
        email: 'resettest@example.com',
        passwordHash,
        role: 'patient',
        isVerified: true,
      },
    });

    await prisma.userProfile.create({
      data: {
        userId: testUser.id,
        firstName: 'Reset',
        lastName: 'Test',
        languagePreference: 'en',
      },
    });

    testUserId = testUser.id;
    testUserEmail = testUser.email;
  });

  afterAll(async () => {
    await prisma.userProfile.deleteMany({ where: { userId: testUserId } });
    await prisma.user.deleteMany({ where: { id: testUserId } });
    await prisma.$disconnect();
  });

  describe('POST /api/users/forgot-password', () => {
    it('should initiate password reset for existing user', async () => {
      const response = await request(app).post('/api/users/forgot-password').send({
        email: testUserEmail,
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('resetToken');
      expect(response.body.data).toHaveProperty('verificationCode');
      expect(response.body.data.message).toContain('Verification code sent');
    });

    it('should validate email format', async () => {
      const response = await request(app).post('/api/users/forgot-password').send({
        email: 'invalid-email',
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Complete Password Reset Flow', () => {
    it('should complete full password reset flow', async () => {
      // Step 1: Initiate password reset
      const forgotResponse = await request(app).post('/api/users/forgot-password').send({
        email: testUserEmail,
      });

      expect(forgotResponse.status).toBe(200);
      const { resetToken, verificationCode } = forgotResponse.body.data;

      // Step 2: Verify reset code
      const verifyResponse = await request(app).post('/api/users/verify-reset-code').send({
        resetToken,
        verificationCode,
      });

      expect(verifyResponse.status).toBe(200);
      expect(verifyResponse.body.success).toBe(true);
      expect(verifyResponse.body.data.message).toBe('Verification successful');

      // Step 3: Reset password
      const resetResponse = await request(app).post('/api/users/reset-password').send({
        resetToken,
        newPassword: 'NewPassword@123',
      });

      expect(resetResponse.status).toBe(200);
      expect(resetResponse.body.success).toBe(true);
      expect(resetResponse.body.data.message).toBe('Password reset successful');

      // Verify the password was actually changed by trying to use the old token
      const retryResponse = await request(app).post('/api/users/reset-password').send({
        resetToken,
        newPassword: 'AnotherPassword@123',
      });

      expect(retryResponse.status).toBe(400);
      expect(retryResponse.body.error.message).toContain('Invalid or expired');
    });

    it('should reject invalid verification code', async () => {
      const forgotResponse = await request(app).post('/api/users/forgot-password').send({
        email: testUserEmail,
      });

      const { resetToken } = forgotResponse.body.data;

      const verifyResponse = await request(app).post('/api/users/verify-reset-code').send({
        resetToken,
        verificationCode: '000000',
      });

      expect(verifyResponse.status).toBe(400);
      expect(verifyResponse.body.success).toBe(false);
      expect(verifyResponse.body.error.message).toContain('Invalid verification code');
    });

    it('should reject password reset without verification', async () => {
      const forgotResponse = await request(app).post('/api/users/forgot-password').send({
        email: testUserEmail,
      });

      const { resetToken } = forgotResponse.body.data;

      // Try to reset without verifying
      const resetResponse = await request(app).post('/api/users/reset-password').send({
        resetToken,
        newPassword: 'NewPassword@123',
      });

      expect(resetResponse.status).toBe(400);
      expect(resetResponse.body.success).toBe(false);
      expect(resetResponse.body.error.message).toContain('not verified');
    });
  });

  describe('POST /api/users/resend-verification-code', () => {
    it('should resend verification code', async () => {
      const forgotResponse = await request(app).post('/api/users/forgot-password').send({
        email: testUserEmail,
      });

      const { resetToken } = forgotResponse.body.data;

      const resendResponse = await request(app).post('/api/users/resend-verification-code').send({
        resetToken,
      });

      expect(resendResponse.status).toBe(200);
      expect(resendResponse.body.success).toBe(true);
      expect(resendResponse.body.data).toHaveProperty('verificationCode');
    });

    it('should reject invalid reset token', async () => {
      const response = await request(app).post('/api/users/resend-verification-code').send({
        resetToken: 'invalid-token',
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});
