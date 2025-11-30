import request from 'supertest';
import express, { Request, Response } from 'express';
import { authenticateToken, authorizeRoles } from '../auth.middleware';
import { generateAccessToken } from '../../utils/jwt.util';

// Create test app with protected routes
const app = express();
app.use(express.json());

// Public route
app.get('/api/public', (_req: Request, res: Response) => {
  res.json({ success: true, message: 'Public endpoint' });
});

// Protected route - requires authentication only
app.get('/api/protected', authenticateToken, (_req: Request, res: Response) => {
  res.json({ success: true, message: 'Protected endpoint', user: _req.user });
});

// Patient-only route
app.get(
  '/api/patient-only',
  authenticateToken,
  authorizeRoles('patient'),
  (_req: Request, res: Response) => {
    res.json({ success: true, message: 'Patient-only endpoint' });
  }
);

// Doctor-only route
app.get(
  '/api/doctor-only',
  authenticateToken,
  authorizeRoles('doctor'),
  (_req: Request, res: Response) => {
    res.json({ success: true, message: 'Doctor-only endpoint' });
  }
);

// Facilitator-only route
app.get(
  '/api/facilitator-only',
  authenticateToken,
  authorizeRoles('facilitator'),
  (_req: Request, res: Response) => {
    res.json({ success: true, message: 'Facilitator-only endpoint' });
  }
);

// Admin-only route
app.get(
  '/api/admin-only',
  authenticateToken,
  authorizeRoles('admin'),
  (_req: Request, res: Response) => {
    res.json({ success: true, message: 'Admin-only endpoint' });
  }
);

// Multi-role route (doctor or facilitator)
app.get(
  '/api/doctor-or-facilitator',
  authenticateToken,
  authorizeRoles('doctor', 'facilitator'),
  (_req: Request, res: Response) => {
    res.json({ success: true, message: 'Doctor or Facilitator endpoint' });
  }
);

// Admin or doctor route
app.get(
  '/api/admin-or-doctor',
  authenticateToken,
  authorizeRoles('admin', 'doctor'),
  (_req: Request, res: Response) => {
    res.json({ success: true, message: 'Admin or Doctor endpoint' });
  }
);

describe('RBAC Integration Tests', () => {
  let patientToken: string;
  let doctorToken: string;
  let facilitatorToken: string;
  let adminToken: string;

  beforeAll(() => {
    // Generate tokens for different roles
    patientToken = generateAccessToken({
      userId: 'patient-123',
      email: 'patient@example.com',
      role: 'patient',
    });

    doctorToken = generateAccessToken({
      userId: 'doctor-123',
      email: 'doctor@example.com',
      role: 'doctor',
    });

    facilitatorToken = generateAccessToken({
      userId: 'facilitator-123',
      email: 'facilitator@example.com',
      role: 'facilitator',
    });

    adminToken = generateAccessToken({
      userId: 'admin-123',
      email: 'admin@example.com',
      role: 'admin',
    });
  });

  describe('Public Endpoints', () => {
    it('should allow access without authentication', async () => {
      const response = await request(app).get('/api/public');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Public endpoint');
    });
  });

  describe('Authentication Middleware', () => {
    it('should allow access with valid token', async () => {
      const response = await request(app)
        .get('/api/protected')
        .set('Authorization', `Bearer ${patientToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.user).toHaveProperty('userId', 'patient-123');
      expect(response.body.user).toHaveProperty('role', 'patient');
    });

    it('should reject request without token', async () => {
      const response = await request(app).get('/api/protected');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('TOKEN_MISSING');
    });

    it('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/protected')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('TOKEN_INVALID');
    });

    it('should reject request with malformed authorization header', async () => {
      const response = await request(app)
        .get('/api/protected')
        .set('Authorization', 'InvalidFormat token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Role-Based Authorization - Single Role', () => {
    describe('Patient-only endpoint', () => {
      it('should allow patient access', async () => {
        const response = await request(app)
          .get('/api/patient-only')
          .set('Authorization', `Bearer ${patientToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });

      it('should deny doctor access', async () => {
        const response = await request(app)
          .get('/api/patient-only')
          .set('Authorization', `Bearer ${doctorToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('INSUFFICIENT_PERMISSIONS');
      });

      it('should deny facilitator access', async () => {
        const response = await request(app)
          .get('/api/patient-only')
          .set('Authorization', `Bearer ${facilitatorToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
      });

      it('should deny admin access', async () => {
        const response = await request(app)
          .get('/api/patient-only')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
      });
    });

    describe('Doctor-only endpoint', () => {
      it('should allow doctor access', async () => {
        const response = await request(app)
          .get('/api/doctor-only')
          .set('Authorization', `Bearer ${doctorToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });

      it('should deny patient access', async () => {
        const response = await request(app)
          .get('/api/doctor-only')
          .set('Authorization', `Bearer ${patientToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
      });

      it('should deny facilitator access', async () => {
        const response = await request(app)
          .get('/api/doctor-only')
          .set('Authorization', `Bearer ${facilitatorToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
      });
    });

    describe('Facilitator-only endpoint', () => {
      it('should allow facilitator access', async () => {
        const response = await request(app)
          .get('/api/facilitator-only')
          .set('Authorization', `Bearer ${facilitatorToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });

      it('should deny patient access', async () => {
        const response = await request(app)
          .get('/api/facilitator-only')
          .set('Authorization', `Bearer ${patientToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
      });

      it('should deny doctor access', async () => {
        const response = await request(app)
          .get('/api/facilitator-only')
          .set('Authorization', `Bearer ${doctorToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
      });
    });

    describe('Admin-only endpoint', () => {
      it('should allow admin access', async () => {
        const response = await request(app)
          .get('/api/admin-only')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });

      it('should deny patient access', async () => {
        const response = await request(app)
          .get('/api/admin-only')
          .set('Authorization', `Bearer ${patientToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
      });

      it('should deny doctor access', async () => {
        const response = await request(app)
          .get('/api/admin-only')
          .set('Authorization', `Bearer ${doctorToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
      });

      it('should deny facilitator access', async () => {
        const response = await request(app)
          .get('/api/admin-only')
          .set('Authorization', `Bearer ${facilitatorToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
      });
    });
  });

  describe('Role-Based Authorization - Multiple Roles', () => {
    describe('Doctor or Facilitator endpoint', () => {
      it('should allow doctor access', async () => {
        const response = await request(app)
          .get('/api/doctor-or-facilitator')
          .set('Authorization', `Bearer ${doctorToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });

      it('should allow facilitator access', async () => {
        const response = await request(app)
          .get('/api/doctor-or-facilitator')
          .set('Authorization', `Bearer ${facilitatorToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });

      it('should deny patient access', async () => {
        const response = await request(app)
          .get('/api/doctor-or-facilitator')
          .set('Authorization', `Bearer ${patientToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
      });

      it('should deny admin access', async () => {
        const response = await request(app)
          .get('/api/doctor-or-facilitator')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
      });
    });

    describe('Admin or Doctor endpoint', () => {
      it('should allow admin access', async () => {
        const response = await request(app)
          .get('/api/admin-or-doctor')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });

      it('should allow doctor access', async () => {
        const response = await request(app)
          .get('/api/admin-or-doctor')
          .set('Authorization', `Bearer ${doctorToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });

      it('should deny patient access', async () => {
        const response = await request(app)
          .get('/api/admin-or-doctor')
          .set('Authorization', `Bearer ${patientToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
      });

      it('should deny facilitator access', async () => {
        const response = await request(app)
          .get('/api/admin-or-doctor')
          .set('Authorization', `Bearer ${facilitatorToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
      });
    });
  });

  describe('Error Response Format', () => {
    it('should return consistent error format for authentication failures', async () => {
      const response = await request(app).get('/api/protected');

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toHaveProperty('code');
      expect(response.body.error).toHaveProperty('message');
      expect(response.body.error).toHaveProperty('timestamp');
      expect(response.body.error).toHaveProperty('requestId');
    });

    it('should return consistent error format for authorization failures', async () => {
      const response = await request(app)
        .get('/api/doctor-only')
        .set('Authorization', `Bearer ${patientToken}`);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toHaveProperty('code', 'INSUFFICIENT_PERMISSIONS');
      expect(response.body.error).toHaveProperty('message');
      expect(response.body.error).toHaveProperty('timestamp');
      expect(response.body.error).toHaveProperty('requestId');
    });
  });
});
