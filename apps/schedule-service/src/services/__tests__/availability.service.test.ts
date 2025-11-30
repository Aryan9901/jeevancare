// Create mock functions before importing
const mockDoctorAvailability = {
  findFirst: jest.fn(),
  findMany: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

const mockAppointment = {
  findMany: jest.fn(),
  count: jest.fn(),
};

// Mock Prisma Client
jest.mock('@aarogya/database', () => {
  return {
    PrismaClient: jest.fn().mockImplementation(() => ({
      doctorAvailability: mockDoctorAvailability,
      appointment: mockAppointment,
    })),
  };
});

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
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';
import { AvailabilityService } from '../availability.service';

describe('AvailabilityService', () => {
  let service: AvailabilityService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AvailabilityService();
  });

  describe('setAvailability', () => {
    it('should create new availability when none exists', async () => {
      const availabilityData = {
        doctorId: 'doctor-123',
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '17:00',
        slotDurationMinutes: 30,
      };

      mockDoctorAvailability.findFirst.mockResolvedValue(null);
      mockDoctorAvailability.create.mockResolvedValue({
        id: 'avail-123',
        ...availabilityData,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.setAvailability(availabilityData);

      expect(mockDoctorAvailability.findFirst).toHaveBeenCalledWith({
        where: {
          doctorId: 'doctor-123',
          dayOfWeek: 1,
        },
      });
      expect(mockDoctorAvailability.create).toHaveBeenCalled();
      expect(result.id).toBe('avail-123');
    });

    it('should update existing availability', async () => {
      const availabilityData = {
        doctorId: 'doctor-123',
        dayOfWeek: 1,
        startTime: '10:00',
        endTime: '18:00',
        slotDurationMinutes: 45,
      };

      const existingAvailability = {
        id: 'avail-123',
        doctorId: 'doctor-123',
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '17:00',
        slotDurationMinutes: 30,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDoctorAvailability.findFirst.mockResolvedValue(existingAvailability);
      mockDoctorAvailability.update.mockResolvedValue({
        ...existingAvailability,
        ...availabilityData,
      });

      const result = await service.setAvailability(availabilityData);

      expect(mockDoctorAvailability.update).toHaveBeenCalledWith({
        where: { id: 'avail-123' },
        data: {
          startTime: '10:00',
          endTime: '18:00',
          slotDurationMinutes: 45,
          isActive: true,
        },
      });
      expect(result.startTime).toBe('10:00');
    });
  });

  describe('getDoctorAvailability', () => {
    it('should return all availability records for a doctor', async () => {
      const mockAvailability = [
        {
          id: 'avail-1',
          doctorId: 'doctor-123',
          dayOfWeek: 1,
          startTime: '09:00',
          endTime: '17:00',
          slotDurationMinutes: 30,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'avail-2',
          doctorId: 'doctor-123',
          dayOfWeek: 3,
          startTime: '10:00',
          endTime: '16:00',
          slotDurationMinutes: 30,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockDoctorAvailability.findMany.mockResolvedValue(mockAvailability);

      const result = await service.getDoctorAvailability('doctor-123');

      expect(mockDoctorAvailability.findMany).toHaveBeenCalledWith({
        where: { doctorId: 'doctor-123' },
        orderBy: { dayOfWeek: 'asc' },
      });
      expect(result).toHaveLength(2);
      expect(result[0].dayOfWeek).toBe(1);
    });
  });

  describe('getAvailableSlots', () => {
    it('should return empty array when doctor has no availability', async () => {
      mockDoctorAvailability.findFirst.mockResolvedValue(null);

      const result = await service.getAvailableSlots('doctor-123', '2025-10-20');

      expect(result).toEqual([]);
    });

    it('should generate time slots correctly', async () => {
      const availability = {
        id: 'avail-123',
        doctorId: 'doctor-123',
        dayOfWeek: 1, // Monday
        startTime: '09:00',
        endTime: '11:00',
        slotDurationMinutes: 30,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDoctorAvailability.findFirst.mockResolvedValue(availability);
      mockAppointment.findMany.mockResolvedValue([]);

      const result = await service.getAvailableSlots('doctor-123', '2025-10-20'); // Monday

      expect(result).toHaveLength(4); // 09:00-09:30, 09:30-10:00, 10:00-10:30, 10:30-11:00
      expect(result[0]).toEqual({
        startTime: '09:00',
        endTime: '09:30',
        isAvailable: true,
      });
      expect(result[3]).toEqual({
        startTime: '10:30',
        endTime: '11:00',
        isAvailable: true,
      });
    });

    it('should mark slots as unavailable when booked', async () => {
      const availability = {
        id: 'avail-123',
        doctorId: 'doctor-123',
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '11:00',
        slotDurationMinutes: 30,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const bookedAppointment = {
        scheduledTime: new Date('2025-10-20T09:30:00'),
        durationMinutes: 30,
      };

      mockDoctorAvailability.findFirst.mockResolvedValue(availability);
      mockAppointment.findMany.mockResolvedValue([bookedAppointment]);

      const result = await service.getAvailableSlots('doctor-123', '2025-10-20');

      expect(result[0].isAvailable).toBe(true); // 09:00-09:30
      expect(result[1].isAvailable).toBe(false); // 09:30-10:00 (booked)
      expect(result[2].isAvailable).toBe(true); // 10:00-10:30
    });

    it('should handle overlapping appointments correctly', async () => {
      const availability = {
        id: 'avail-123',
        doctorId: 'doctor-123',
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '12:00',
        slotDurationMinutes: 30,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Appointment from 09:45 to 10:45 (60 minutes)
      const bookedAppointment = {
        scheduledTime: new Date('2025-10-20T09:45:00'),
        durationMinutes: 60,
      };

      mockDoctorAvailability.findFirst.mockResolvedValue(availability);
      mockAppointment.findMany.mockResolvedValue([bookedAppointment]);

      const result = await service.getAvailableSlots('doctor-123', '2025-10-20');

      expect(result[0].isAvailable).toBe(true); // 09:00-09:30
      expect(result[1].isAvailable).toBe(false); // 09:30-10:00 (overlaps)
      expect(result[2].isAvailable).toBe(false); // 10:00-10:30 (overlaps)
      expect(result[3].isAvailable).toBe(false); // 10:30-11:00 (overlaps)
      expect(result[4].isAvailable).toBe(true); // 11:00-11:30
    });
  });

  describe('isSlotAvailable', () => {
    it('should return false when doctor has no availability', async () => {
      mockDoctorAvailability.findFirst.mockResolvedValue(null);

      const scheduledTime = new Date('2025-10-20T10:00:00');
      const result = await service.isSlotAvailable('doctor-123', scheduledTime, 30);

      expect(result).toBe(false);
    });

    it('should return false when time is outside availability hours', async () => {
      const availability = {
        id: 'avail-123',
        doctorId: 'doctor-123',
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '17:00',
        slotDurationMinutes: 30,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDoctorAvailability.findFirst.mockResolvedValue(availability);

      const scheduledTime = new Date('2025-10-20T08:00:00'); // Before start time
      const result = await service.isSlotAvailable('doctor-123', scheduledTime, 30);

      expect(result).toBe(false);
    });

    it('should return false when slot overlaps with existing appointment', async () => {
      const availability = {
        id: 'avail-123',
        doctorId: 'doctor-123',
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '17:00',
        slotDurationMinutes: 30,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDoctorAvailability.findFirst.mockResolvedValue(availability);
      mockAppointment.count.mockResolvedValue(1); // Overlapping appointment exists

      const scheduledTime = new Date('2025-10-20T10:00:00');
      const result = await service.isSlotAvailable('doctor-123', scheduledTime, 30);

      expect(result).toBe(false);
    });

    it('should return true when slot is available', async () => {
      const availability = {
        id: 'avail-123',
        doctorId: 'doctor-123',
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '17:00',
        slotDurationMinutes: 30,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDoctorAvailability.findFirst.mockResolvedValue(availability);
      mockAppointment.count.mockResolvedValue(0); // No overlapping appointments

      const scheduledTime = new Date('2025-10-20T10:00:00');
      const result = await service.isSlotAvailable('doctor-123', scheduledTime, 30);

      expect(result).toBe(true);
    });
  });

  describe('Time slot generation edge cases', () => {
    it('should handle slots that do not fit evenly', async () => {
      const availability = {
        id: 'avail-123',
        doctorId: 'doctor-123',
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '10:20', // Only 80 minutes, with 30-min slots
        slotDurationMinutes: 30,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDoctorAvailability.findFirst.mockResolvedValue(availability);
      mockAppointment.findMany.mockResolvedValue([]);

      const result = await service.getAvailableSlots('doctor-123', '2025-10-20');

      // Should only generate 2 complete slots (09:00-09:30, 09:30-10:00)
      // The partial slot from 10:00-10:20 should not be included
      expect(result).toHaveLength(2);
    });

    it('should handle different slot durations', async () => {
      const availability = {
        id: 'avail-123',
        doctorId: 'doctor-123',
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '12:00',
        slotDurationMinutes: 60, // 1-hour slots
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDoctorAvailability.findFirst.mockResolvedValue(availability);
      mockAppointment.findMany.mockResolvedValue([]);

      const result = await service.getAvailableSlots('doctor-123', '2025-10-20');

      expect(result).toHaveLength(3); // 09:00-10:00, 10:00-11:00, 11:00-12:00
      expect(result[0]).toEqual({
        startTime: '09:00',
        endTime: '10:00',
        isAvailable: true,
      });
    });
  });
});
