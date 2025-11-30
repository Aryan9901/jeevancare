import { PrismaClient } from '@aarogya/database';
import { appointmentService } from '../appointment.service';
import { availabilityService } from '../availability.service';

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

// Mock availability service
jest.mock('../availability.service', () => ({
  availabilityService: {
    isSlotAvailable: jest.fn(),
  },
}));

describe('AppointmentService', () => {
  let prisma: any;

  beforeEach(() => {
    prisma = new PrismaClient();
    jest.clearAllMocks();
  });

  describe('createAppointment', () => {
    const mockAppointmentData = {
      patientId: 'patient-123',
      doctorId: 'doctor-456',
      scheduledTime: new Date('2025-10-20T10:00:00Z'),
      durationMinutes: 30,
    };

    const mockPatient = {
      id: 'patient-123',
      email: 'patient@test.com',
      role: 'patient',
    };

    const mockDoctor = {
      id: 'doctor-456',
      email: 'doctor@test.com',
      role: 'doctor',
    };

    const mockCreatedAppointment = {
      id: 'appointment-789',
      ...mockAppointmentData,
      status: 'scheduled',
      patient: {
        id: mockPatient.id,
        email: mockPatient.email,
        profile: {
          firstName: 'John',
          lastName: 'Doe',
        },
      },
      doctor: {
        id: mockDoctor.id,
        email: mockDoctor.email,
        profile: {
          firstName: 'Dr. Jane',
          lastName: 'Smith',
        },
        doctorProfile: {
          specialization: 'General Physician',
        },
      },
    };

    it('should create an appointment successfully', async () => {
      (availabilityService.isSlotAvailable as jest.Mock).mockResolvedValue(true);
      prisma.user.findUnique.mockResolvedValueOnce(mockPatient).mockResolvedValueOnce(mockDoctor);
      prisma.appointment.create.mockResolvedValue(mockCreatedAppointment);

      const result = await appointmentService.createAppointment(mockAppointmentData);

      expect(availabilityService.isSlotAvailable).toHaveBeenCalledWith(
        mockAppointmentData.doctorId,
        mockAppointmentData.scheduledTime,
        mockAppointmentData.durationMinutes
      );
      expect(prisma.user.findUnique).toHaveBeenCalledTimes(2);
      expect(prisma.appointment.create).toHaveBeenCalled();
      expect(result).toEqual(mockCreatedAppointment);
    });

    it('should throw error if scheduled time is in the past', async () => {
      const pastAppointment = {
        ...mockAppointmentData,
        scheduledTime: new Date('2020-01-01T10:00:00Z'),
      };

      await expect(appointmentService.createAppointment(pastAppointment)).rejects.toThrow(
        'Scheduled time must be in the future'
      );
    });

    it('should throw error if slot is not available', async () => {
      (availabilityService.isSlotAvailable as jest.Mock).mockResolvedValue(false);

      await expect(appointmentService.createAppointment(mockAppointmentData)).rejects.toThrow(
        'The selected time slot is not available'
      );
    });

    it('should throw error if patient is invalid', async () => {
      (availabilityService.isSlotAvailable as jest.Mock).mockResolvedValue(true);
      prisma.user.findUnique.mockResolvedValueOnce(null);

      await expect(appointmentService.createAppointment(mockAppointmentData)).rejects.toThrow(
        'Invalid patient ID'
      );
    });

    it('should throw error if doctor is invalid', async () => {
      (availabilityService.isSlotAvailable as jest.Mock).mockResolvedValue(true);
      prisma.user.findUnique.mockResolvedValueOnce(mockPatient).mockResolvedValueOnce(null);

      await expect(appointmentService.createAppointment(mockAppointmentData)).rejects.toThrow(
        'Invalid doctor ID'
      );
    });
  });

  describe('getAppointmentById', () => {
    it('should return appointment by ID', async () => {
      const mockAppointment = {
        id: 'appointment-123',
        patientId: 'patient-123',
        doctorId: 'doctor-456',
        scheduledTime: new Date('2025-10-20T10:00:00Z'),
        status: 'scheduled',
      };

      prisma.appointment.findUnique.mockResolvedValue(mockAppointment);

      const result = await appointmentService.getAppointmentById('appointment-123');

      expect(prisma.appointment.findUnique).toHaveBeenCalledWith({
        where: { id: 'appointment-123' },
        include: expect.any(Object),
      });
      expect(result).toEqual(mockAppointment);
    });

    it('should throw error if appointment not found', async () => {
      prisma.appointment.findUnique.mockResolvedValue(null);

      await expect(appointmentService.getAppointmentById('invalid-id')).rejects.toThrow(
        'Appointment not found'
      );
    });
  });

  describe('getAppointments', () => {
    it('should return appointments with filters', async () => {
      const mockAppointments = [
        {
          id: 'appointment-1',
          doctorId: 'doctor-123',
          status: 'scheduled',
        },
        {
          id: 'appointment-2',
          doctorId: 'doctor-123',
          status: 'confirmed',
        },
      ];

      prisma.appointment.findMany.mockResolvedValue(mockAppointments);

      const result = await appointmentService.getAppointments({ doctorId: 'doctor-123' });

      expect(prisma.appointment.findMany).toHaveBeenCalledWith({
        where: { doctorId: 'doctor-123' },
        include: expect.any(Object),
        orderBy: { scheduledTime: 'asc' },
      });
      expect(result).toEqual(mockAppointments);
    });
  });

  describe('updateAppointment', () => {
    const mockExistingAppointment = {
      id: 'appointment-123',
      patientId: 'patient-123',
      doctorId: 'doctor-456',
      scheduledTime: new Date('2025-10-20T10:00:00Z'),
      durationMinutes: 30,
      status: 'scheduled',
    };

    it('should update appointment successfully', async () => {
      const updateData = {
        status: 'confirmed' as any,
      };

      prisma.appointment.findUnique.mockResolvedValue(mockExistingAppointment);
      prisma.appointment.update.mockResolvedValue({
        ...mockExistingAppointment,
        ...updateData,
      });

      const result = await appointmentService.updateAppointment('appointment-123', updateData);

      expect(prisma.appointment.update).toHaveBeenCalled();
      expect(result.status).toBe('confirmed');
    });

    it('should throw error if appointment not found', async () => {
      prisma.appointment.findUnique.mockResolvedValue(null);

      await expect(
        appointmentService.updateAppointment('invalid-id', { status: 'confirmed' as any })
      ).rejects.toThrow('Appointment not found');
    });

    it('should validate new time slot when rescheduling', async () => {
      const newScheduledTime = new Date('2025-10-21T14:00:00Z');

      prisma.appointment.findUnique.mockResolvedValue(mockExistingAppointment);
      (availabilityService.isSlotAvailable as jest.Mock).mockResolvedValue(true);
      prisma.appointment.update.mockResolvedValue({
        ...mockExistingAppointment,
        scheduledTime: newScheduledTime,
      });

      await appointmentService.updateAppointment('appointment-123', {
        scheduledTime: newScheduledTime,
      });

      expect(availabilityService.isSlotAvailable).toHaveBeenCalledWith(
        mockExistingAppointment.doctorId,
        newScheduledTime,
        mockExistingAppointment.durationMinutes
      );
    });
  });

  describe('cancelAppointment', () => {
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

      const result = await appointmentService.cancelAppointment(
        'appointment-123',
        'Patient request'
      );

      expect(prisma.appointment.update).toHaveBeenCalledWith({
        where: { id: 'appointment-123' },
        data: {
          status: 'cancelled',
          cancellationReason: 'Patient request',
        },
      });
      expect(result.status).toBe('cancelled');
    });

    it('should throw error if appointment not found', async () => {
      prisma.appointment.findUnique.mockResolvedValue(null);

      await expect(appointmentService.cancelAppointment('invalid-id')).rejects.toThrow(
        'Appointment not found'
      );
    });

    it('should throw error if appointment is already cancelled', async () => {
      prisma.appointment.findUnique.mockResolvedValue({
        id: 'appointment-123',
        status: 'cancelled',
      });

      await expect(appointmentService.cancelAppointment('appointment-123')).rejects.toThrow(
        'Appointment is already cancelled'
      );
    });

    it('should throw error if appointment is completed', async () => {
      prisma.appointment.findUnique.mockResolvedValue({
        id: 'appointment-123',
        status: 'completed',
      });

      await expect(appointmentService.cancelAppointment('appointment-123')).rejects.toThrow(
        'Cannot cancel a completed appointment'
      );
    });
  });

  describe('getUpcomingAppointmentsForReminders', () => {
    it('should return upcoming appointments for reminders', async () => {
      const mockAppointments = [
        {
          id: 'appointment-1',
          scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
          status: 'scheduled',
          reminderSent: false,
        },
      ];

      prisma.appointment.findMany.mockResolvedValue(mockAppointments);

      const result = await appointmentService.getUpcomingAppointmentsForReminders(24);

      expect(prisma.appointment.findMany).toHaveBeenCalledWith({
        where: expect.objectContaining({
          status: { in: ['scheduled', 'confirmed'] },
          reminderSent: false,
        }),
        include: expect.any(Object),
      });
      expect(result).toEqual(mockAppointments);
    });
  });

  describe('getDoctorAppointmentStats', () => {
    it('should return appointment statistics for a doctor', async () => {
      prisma.appointment.count
        .mockResolvedValueOnce(10) // total
        .mockResolvedValueOnce(3) // scheduled
        .mockResolvedValueOnce(2) // confirmed
        .mockResolvedValueOnce(1) // in_progress
        .mockResolvedValueOnce(3) // completed
        .mockResolvedValueOnce(1); // cancelled

      const result = await appointmentService.getDoctorAppointmentStats('doctor-123');

      expect(result).toEqual({
        total: 10,
        byStatus: {
          scheduled: 3,
          confirmed: 2,
          inProgress: 1,
          completed: 3,
          cancelled: 1,
        },
      });
    });
  });
});
