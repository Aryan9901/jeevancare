import request from 'supertest';
import app from '../main';
import { PrismaClient } from '@aarogya/database';
import jwt from 'jsonwebtoken';

// Mock Prisma Client
jest.mock('@aarogya/database', () => {
  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
    },
    appointment: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    doctorAvailability: {
      findFirst: jest.fn(),
    },
  };

  return {
    PrismaClient: jest.fn(() => mockPrisma),
    AppointmentStatus: {
      scheduled: 'scheduled',
      confirmed: 'confirmed',
      in_progress: 'in_progress',
      completed: 'completed',
      cancelled: 'cancelled',
    },
  };
});

describe('Appointment API Integration Tests', () => {
  let prisma: any;
  let facilitatorToken: string;
  let patientToken: string;
  let doctorToken: string;
  let adminToken: string;

  beforeAll(() => {
    const secret = process.env.JWT_SECRET || 'your-secret-key';

    facilitatorToken = jwt.sign(
      { id: 'facilitator-123', email: 'facilitator@test.com', role: 'facilitator' },
      secret
    );

    patientToken = jwt.sign(
      { id: 'patient-123', email: 'patient@test.com', role: 'patient' },
      secret
    );

    doctorToken = jwt.sign({ id: 'doctor-456', email: 'doctor@test.com', role: 'doctor' }, secret);

    adminToken = jwt.sign({ id: 'admin-789', email: 'admin@test.com', role: 'admin' }, secret);
  });

  beforeEach(() => {
    prisma = new PrismaClient();
    jest.clearAllMocks();
  });

  describe('POST /api/appointments', () => {
    const appointmentData = {
      patientId: 'patient-123',
      doctorId: 'doctor-456',
      scheduledTime: '2025-10-20T10:00:00Z',
      durationMinutes: 30,
    };

    it('should create appointment successfully with facilitator token', async () => {
      const mockPatient = { id: 'patient-123', role: 'patient' };
      const mockDoctor = { id: 'doctor-456', role: 'doctor' };
      const mockAvailability = {
        id: 'avail-1',
        doctorId: 'doctor-456',
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '17:00',
        slotDurationMinutes: 30,
        isActive: true,
      };

      prisma.user.findUnique.mockResolvedValueOnce(mockPatient).mockResolvedValueOnce(mockDoctor);
      prisma.doctorAvailability.findFirst.mockResolvedValue(mockAvailability);
      prisma.appointment.count.mockResolvedValue(0);
      prisma.appointment.create.mockResolvedValue({
        id: 'appointment-123',
        ...appointmentData,
        scheduledTime: new Date(appointmentData.scheduledTime),
        status: 'scheduled',
        patient: {
          id: mockPatient.id,
          email: 'patient@test.com',
          profile: { firstName: 'John', lastName: 'Doe' },
        },
        doctor: {
          id: mockDoctor.id,
          email: 'doctor@test.com',
          profile: { firstName: 'Dr. Jane', lastName: 'Smith' },
          doctorProfile: { specialization: 'General Physician' },
        },
      });

      const response = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${facilitatorToken}`)
        .send(appointmentData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app).post('/api/appointments').send(appointmentData);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should return 403 with doctor token (not authorized to create)', async () => {
      const response = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(appointmentData);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 with invalid data', async () => {
      const response = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${facilitatorToken}`)
        .send({
          patientId: 'invalid-uuid',
          doctorId: 'doctor-456',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/appointments/:id', () => {
    it('should get appointment by ID', async () => {
      const mockAppointment = {
        id: 'appointment-123',
        patientId: 'patient-123',
        doctorId: 'doctor-456',
        scheduledTime: new Date('2025-10-20T10:00:00Z'),
        status: 'scheduled',
        patient: {
          id: 'patient-123',
          email: 'patient@test.com',
          profile: { firstName: 'John', lastName: 'Doe' },
        },
        doctor: {
          id: 'doctor-456',
          email: 'doctor@test.com',
          profile: { firstName: 'Dr. Jane', lastName: 'Smith' },
          doctorProfile: { specialization: 'General Physician' },
        },
      };

      prisma.appointment.findUnique.mockResolvedValue(mockAppointment);

      const response = await request(app)
        .get('/api/appointments/appointment-123')
        .set('Authorization', `Bearer ${patientToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe('appointment-123');
    });

    it('should return 404 if appointment not found', async () => {
      prisma.appointment.findUnique.mockResolvedValue(null);

      const response = await request(app)
        .get('/api/appointments/invalid-id')
        .set('Authorization', `Bearer ${patientToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/appointments/doctor/:doctorId', () => {
    it('should get appointments by doctor ID', async () => {
      const mockAppointments = [
        {
          id: 'appointment-1',
          doctorId: 'doctor-456',
          status: 'scheduled',
          patient: {
            id: 'patient-123',
            email: 'patient@test.com',
            profile: { firstName: 'John', lastName: 'Doe' },
          },
          doctor: {
            id: 'doctor-456',
            email: 'doctor@test.com',
            profile: { firstName: 'Dr. Jane', lastName: 'Smith' },
            doctorProfile: { specialization: 'General Physician' },
          },
          nodalCenter: null,
        },
      ];

      prisma.appointment.findMany.mockResolvedValue(mockAppointments);

      const response = await request(app)
        .get('/api/appointments/doctor/doctor-456')
        .set('Authorization', `Bearer ${doctorToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
    });
  });

  describe('GET /api/appointments/patient/:patientId', () => {
    it('should get appointments by patient ID', async () => {
      const mockAppointments = [
        {
          id: 'appointment-1',
          patientId: 'patient-123',
          status: 'scheduled',
          patient: {
            id: 'patient-123',
            email: 'patient@test.com',
            profile: { firstName: 'John', lastName: 'Doe' },
          },
          doctor: {
            id: 'doctor-456',
            email: 'doctor@test.com',
            profile: { firstName: 'Dr. Jane', lastName: 'Smith' },
            doctorProfile: { specialization: 'General Physician' },
          },
          nodalCenter: null,
        },
      ];

      prisma.appointment.findMany.mockResolvedValue(mockAppointments);

      const response = await request(app)
        .get('/api/appointments/patient/patient-123')
        .set('Authorization', `Bearer ${patientToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
    });
  });

  describe('PUT /api/appointments/:id', () => {
    it('should update appointment successfully', async () => {
      const mockExistingAppointment = {
        id: 'appointment-123',
        patientId: 'patient-123',
        doctorId: 'doctor-456',
        scheduledTime: new Date('2025-10-20T10:00:00Z'),
        durationMinutes: 30,
        status: 'scheduled',
      };

      prisma.appointment.findUnique.mockResolvedValue(mockExistingAppointment);
      prisma.appointment.update.mockResolvedValue({
        ...mockExistingAppointment,
        status: 'confirmed',
        patient: {
          id: 'patient-123',
          email: 'patient@test.com',
          profile: { firstName: 'John', lastName: 'Doe' },
        },
        doctor: {
          id: 'doctor-456',
          email: 'doctor@test.com',
          profile: { firstName: 'Dr. Jane', lastName: 'Smith' },
          doctorProfile: { specialization: 'General Physician' },
        },
      });

      const response = await request(app)
        .put('/api/appointments/appointment-123')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send({ status: 'confirmed' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('confirmed');
    });
  });

  describe('DELETE /api/appointments/:id', () => {
    it('should cancel appointment successfully', async () => {
      const mockAppointment = {
        id: 'appointment-123',
        status: 'scheduled',
      };

      prisma.appointment.findUnique.mockResolvedValue(mockAppointment);
      prisma.appointment.update.mockResolvedValue({
        ...mockAppointment,
        status: 'cancelled',
        cancellationReason: 'Patient request',
      });

      const response = await request(app)
        .delete('/api/appointments/appointment-123')
        .set('Authorization', `Bearer ${patientToken}`)
        .send({ cancellationReason: 'Patient request' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Appointment cancelled successfully');
    });

    it('should return 422 if appointment is already cancelled', async () => {
      prisma.appointment.findUnique.mockResolvedValue({
        id: 'appointment-123',
        status: 'cancelled',
      });

      const response = await request(app)
        .delete('/api/appointments/appointment-123')
        .set('Authorization', `Bearer ${patientToken}`)
        .send({ cancellationReason: 'Patient request' });

      expect(response.status).toBe(422);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/appointments/reminders/upcoming', () => {
    it('should get upcoming appointments for reminders (admin only)', async () => {
      const mockAppointments = [
        {
          id: 'appointment-1',
          scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
          status: 'scheduled',
          reminderSent: false,
          patient: {
            id: 'patient-123',
            email: 'patient@test.com',
            phone: '1234567890',
            profile: {
              firstName: 'John',
              lastName: 'Doe',
              languagePreference: 'en',
            },
          },
          doctor: {
            id: 'doctor-456',
            email: 'doctor@test.com',
            phone: '0987654321',
            profile: { firstName: 'Dr. Jane', lastName: 'Smith' },
            doctorProfile: { specialization: 'General Physician' },
          },
          facilitator: null,
        },
      ];

      prisma.appointment.findMany.mockResolvedValue(mockAppointments);

      const response = await request(app)
        .get('/api/appointments/reminders/upcoming')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
    });

    it('should return 403 for non-admin users', async () => {
      const response = await request(app)
        .get('/api/appointments/reminders/upcoming')
        .set('Authorization', `Bearer ${patientToken}`);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/appointments/doctor/:doctorId/stats', () => {
    it('should get doctor appointment statistics', async () => {
      prisma.appointment.count
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(3)
        .mockResolvedValueOnce(2)
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(3)
        .mockResolvedValueOnce(1);

      const response = await request(app)
        .get('/api/appointments/doctor/doctor-456/stats')
        .set('Authorization', `Bearer ${doctorToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.total).toBe(10);
      expect(response.body.data.byStatus).toHaveProperty('scheduled');
    });
  });
});
