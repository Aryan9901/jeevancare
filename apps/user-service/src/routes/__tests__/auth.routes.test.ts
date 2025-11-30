import request from 'supertest';
import express from 'express';

// Mock the AuthService before importing
const mockRegister = jest.fn();
const mockLogin = jest.fn();
const mockRefreshToken = jest.fn();
const mockLogout = jest.fn();

jest.mock('../../services/auth.service', () => {
  return {
    AuthService: jest.fn().mockImplementation(() => {
      return {
        register: (...args: any[]) => mockRegister(...args),
        login: (...args: any[]) => mockLogin(...args),
        refreshToken: (...args: any[]) => mockRefreshToken(...args),
        logout: (...args: any[]) => mockLogout(...args),
      };
    }),
  };
});

import authRoutes from '../auth.routes';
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
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';

describe('Auth Routes', () => {
  let app: express.Application;

  beforeEach(() => {
    // Setup Express app with routes
    app = express();
    app.use(express.json());
    app.use('/api/auth', authRoutes);

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('POST /api/auth/register', () => {
    const validRegisterData = {
      email: 'test@example.com',
      password: 'Password123!',
      role: 'patient',
      firstName: 'John',
      lastName: 'Doe',
    };

    it('should register user successfully with valid data', async () => {
      const mockResponse = {
        user: {
          id: 'user-123',
          email: validRegisterData.email,
          role: validRegisterData.role,
          isVerified: false,
        },
        tokens: {
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
        },
      };

      mockRegister.mockResolvedValue(mockResponse);

      const response = await request(app).post('/api/auth/register').send(validRegisterData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(validRegisterData.email);
      expect(response.body.data.tokens).toBeDefined();
    });

    it('should return 400 for invalid email', async () => {
      const invalidData = { ...validRegisterData, email: 'invalid-email' };

      const response = await request(app).post('/api/auth/register').send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_INPUT');
    });

    it('should return 400 for weak password', async () => {
      const invalidData = { ...validRegisterData, password: 'weak' };

      const response = await request(app).post('/api/auth/register').send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_INPUT');
    });

    it('should return 400 for invalid role', async () => {
      const invalidData = { ...validRegisterData, role: 'admin' };

      const response = await request(app).post('/api/auth/register').send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 for missing required fields', async () => {
      const invalidData = { email: 'test@example.com' };

      const response = await request(app).post('/api/auth/register').send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 if user already exists', async () => {
      mockRegister.mockRejectedValue(new Error('User with this email or phone already exists'));

      const response = await request(app).post('/api/auth/register').send(validRegisterData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('REGISTRATION_FAILED');
    });
  });

  describe('POST /api/auth/login', () => {
    const validLoginData = {
      email: 'test@example.com',
      password: 'Password123!',
    };

    it('should login user successfully with valid credentials', async () => {
      const mockResponse = {
        user: {
          id: 'user-123',
          email: validLoginData.email,
          role: 'patient',
          isVerified: true,
          profile: {
            firstName: 'John',
            lastName: 'Doe',
          },
        },
        tokens: {
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
        },
      };

      mockLogin.mockResolvedValue(mockResponse);

      const response = await request(app).post('/api/auth/login').send(validLoginData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(validLoginData.email);
      expect(response.body.data.tokens).toBeDefined();
    });

    it('should return 400 for invalid email format', async () => {
      const invalidData = { ...validLoginData, email: 'invalid-email' };

      const response = await request(app).post('/api/auth/login').send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 401 for invalid credentials', async () => {
      mockLogin.mockRejectedValue(new Error('Invalid credentials'));

      const response = await request(app).post('/api/auth/login').send(validLoginData);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('should return 400 for missing password', async () => {
      const invalidData = { email: 'test@example.com' };

      const response = await request(app).post('/api/auth/login').send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/refresh', () => {
    it('should refresh token successfully with valid refresh token', async () => {
      const mockResponse = {
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      };

      mockRefreshToken.mockResolvedValue(mockResponse);

      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'valid-refresh-token' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
    });

    it('should return 400 for missing refresh token', async () => {
      const response = await request(app).post('/api/auth/refresh').send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 401 for invalid refresh token', async () => {
      mockRefreshToken.mockRejectedValue(new Error('Invalid or expired refresh token'));

      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'invalid-token' });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('TOKEN_REFRESH_FAILED');
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should return 401 for missing authorization header', async () => {
      const response = await request(app).post('/api/auth/logout');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('TOKEN_MISSING');
    });

    it('should return 401 for invalid token', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});
