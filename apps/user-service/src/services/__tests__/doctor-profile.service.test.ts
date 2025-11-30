// Mock dependencies BEFORE imports
const mockPrisma: any = {
  user: {
    findUnique: jest.fn(),
  },
  doctorProfile: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
  },
  doctorAvailability: {
    deleteMany: jest.fn(),
    createMany: jest.fn(),
    findMany: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
  },
};

jest.mock('@aarogya/database', () => ({
  getPrismaClient: jest.fn(() => mockPrisma),
}));

import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { describe } from 'node:test';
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
import { it } from 'node:test';
import { describe } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';
import { DoctorProfileService } from '../doctor-profile.service';

describe('DoctorProfileService', () => {
  let doctorProfileService: DoctorProfileService;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    doctorProfileService = new DoctorProfileService();
  });

  describe('createDoctorProfile', () => {
    const userId = 'user-123';
    const input = {
      specialization: 'Cardiology',
      licenseNumber: 'LIC12345',
      qualifications: [
        { degree: 'MBBS', institution: 'Medical College', year: 2010 },
        { degree: 'MD', institution: 'Medical College', year: 2015 },
      ],
      experienceYears: 10,
      languages: ['English', 'Hindi'],
      consultationFee: 500,
    };

    it('should create doctor profile successfully', async () => {
      const mockUser = {
        id: userId,
        role: 'doctor',
        doctorProfile: null,
      };

      const mockCreatedProfile = {
        id: 'profile-123',
        userId,
        ...input,
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.doctorProfile.findUnique.mockResolvedValue(null);
      mockPrisma.doctorProfile.create.mockResolvedValue(mockCreatedProfile);

      const result = await doctorProfileService.createDoctorProfile(userId, input);

      expect(result).toEqual(mockCreatedProfile);
      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
        include: { doctorProfile: true },
      });
      expect(mockPrisma.doctorProfile.create).toHaveBeenCalledWith({
        data: {
          userId,
          ...input,
        },
      });
    });

    it('should throw error if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(doctorProfileService.createDoctorProfile(userId, input)).rejects.toThrow(
        'User not found'
      );
    });

    it('should throw error if user is not a doctor', async () => {
      const mockUser = {
        id: userId,
        role: 'patient',
        doctorProfile: null,
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(doctorProfileService.createDoctorProfile(userId, input)).rejects.toThrow(
        'User must have doctor role to create doctor profile'
      );
    });

    it('should throw error if doctor profile already exists', async () => {
      const mockUser = {
        id: userId,
        role: 'doctor',
        doctorProfile: { id: 'existing-profile' },
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(doctorProfileService.createDoctorProfile(userId, input)).rejects.toThrow(
        'Doctor profile already exists for this user'
      );
    });

    it('should throw error if license number already in use', async () => {
      const mockUser = {
        id: userId,
        role: 'doctor',
        doctorProfile: null,
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.doctorProfile.findUnique.mockResolvedValue({ id: 'other-profile' });

      await expect(doctorProfileService.createDoctorProfile(userId, input)).rejects.toThrow(
        'License number already in use'
      );
    });
  });

  describe('updateDoctorProfile', () => {
    const userId = 'user-123';
    const input = {
      specialization: 'Neurology',
      experienceYears: 12,
    };

    it('should update doctor profile successfully', async () => {
      const mockExistingProfile = {
        id: 'profile-123',
        userId,
        licenseNumber: 'LIC12345',
      };

      const mockUpdatedProfile = {
        ...mockExistingProfile,
        ...input,
      };

      mockPrisma.doctorProfile.findUnique.mockResolvedValue(mockExistingProfile);
      mockPrisma.doctorProfile.update.mockResolvedValue(mockUpdatedProfile);

      const result = await doctorProfileService.updateDoctorProfile(userId, input);

      expect(result).toEqual(mockUpdatedProfile);
      expect(mockPrisma.doctorProfile.update).toHaveBeenCalledWith({
        where: { userId },
        data: input,
      });
    });

    it('should throw error if doctor profile not found', async () => {
      mockPrisma.doctorProfile.findUnique.mockResolvedValue(null);

      await expect(doctorProfileService.updateDoctorProfile(userId, input)).rejects.toThrow(
        'Doctor profile not found'
      );
    });
  });

  describe('getDoctorProfile', () => {
    const userId = 'user-123';

    it('should get doctor profile successfully', async () => {
      const mockProfile = {
        id: 'profile-123',
        userId,
        specialization: 'Cardiology',
        user: {
          id: userId,
          email: 'doctor@example.com',
          profile: {
            firstName: 'John',
            lastName: 'Doe',
          },
        },
      };

      mockPrisma.doctorProfile.findUnique.mockResolvedValue(mockProfile);

      const result = await doctorProfileService.getDoctorProfile(userId);

      expect(result).toEqual(mockProfile);
      expect(mockPrisma.doctorProfile.findUnique).toHaveBeenCalledWith({
        where: { userId },
        include: {
          user: {
            include: {
              profile: true,
            },
          },
        },
      });
    });

    it('should throw error if doctor profile not found', async () => {
      mockPrisma.doctorProfile.findUnique.mockResolvedValue(null);

      await expect(doctorProfileService.getDoctorProfile(userId)).rejects.toThrow(
        'Doctor profile not found'
      );
    });
  });

  describe('getDoctorList', () => {
    it('should get doctor list with filters', async () => {
      const filters = {
        specialization: 'Cardiology',
        language: 'Hindi',
        page: 1,
        limit: 10,
      };

      const mockDoctors = [
        {
          id: 'profile-1',
          specialization: 'Cardiology',
          user: { id: 'user-1', profile: { firstName: 'John' } },
        },
        {
          id: 'profile-2',
          specialization: 'Cardiology',
          user: { id: 'user-2', profile: { firstName: 'Jane' } },
        },
      ];

      mockPrisma.doctorProfile.findMany.mockResolvedValue(mockDoctors);
      mockPrisma.doctorProfile.count.mockResolvedValue(2);

      const result = await doctorProfileService.getDoctorList(filters);

      expect(result.doctors).toEqual(mockDoctors);
      expect(result.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1,
      });
    });

    it('should get doctor list without filters', async () => {
      const filters = {};

      mockPrisma.doctorProfile.findMany.mockResolvedValue([]);
      mockPrisma.doctorProfile.count.mockResolvedValue(0);

      const result = await doctorProfileService.getDoctorList(filters);

      expect(result.doctors).toEqual([]);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.limit).toBe(20);
    });
  });

  describe('setDoctorAvailability', () => {
    const doctorId = 'user-123';
    const availabilityData = [
      {
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '17:00',
        slotDurationMinutes: 30,
      },
      {
        dayOfWeek: 2,
        startTime: '09:00',
        endTime: '17:00',
      },
    ];

    it('should set doctor availability successfully', async () => {
      const mockDoctor = {
        id: doctorId,
        doctorProfile: { id: 'profile-123' },
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockDoctor);
      mockPrisma.doctorAvailability.deleteMany.mockResolvedValue({ count: 0 });
      mockPrisma.doctorAvailability.createMany.mockResolvedValue({ count: 2 });

      const result = await doctorProfileService.setDoctorAvailability(doctorId, availabilityData);

      expect(result).toEqual({ count: 2 });
      expect(mockPrisma.doctorAvailability.deleteMany).toHaveBeenCalledWith({
        where: { doctorId },
      });
      expect(mockPrisma.doctorAvailability.createMany).toHaveBeenCalled();
    });

    it('should throw error if doctor not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(
        doctorProfileService.setDoctorAvailability(doctorId, availabilityData)
      ).rejects.toThrow('Doctor not found');
    });
  });

  describe('getDoctorAvailability', () => {
    const doctorId = 'user-123';

    it('should get doctor availability successfully', async () => {
      const mockAvailability = [
        {
          id: 'avail-1',
          doctorId,
          dayOfWeek: 1,
          startTime: '09:00',
          endTime: '17:00',
          isActive: true,
        },
      ];

      mockPrisma.doctorAvailability.findMany.mockResolvedValue(mockAvailability);

      const result = await doctorProfileService.getDoctorAvailability(doctorId);

      expect(result).toEqual(mockAvailability);
      expect(mockPrisma.doctorAvailability.findMany).toHaveBeenCalledWith({
        where: {
          doctorId,
          isActive: true,
        },
        orderBy: {
          dayOfWeek: 'asc',
        },
      });
    });
  });

  describe('updateAvailabilityStatus', () => {
    const doctorId = 'user-123';
    const availabilityId = 'avail-123';

    it('should update availability status successfully', async () => {
      const mockAvailability = {
        id: availabilityId,
        doctorId,
        isActive: true,
      };

      const mockUpdated = {
        ...mockAvailability,
        isActive: false,
      };

      mockPrisma.doctorAvailability.findFirst.mockResolvedValue(mockAvailability);
      mockPrisma.doctorAvailability.update.mockResolvedValue(mockUpdated);

      const result = await doctorProfileService.updateAvailabilityStatus(
        doctorId,
        availabilityId,
        false
      );

      expect(result).toEqual(mockUpdated);
      expect(mockPrisma.doctorAvailability.update).toHaveBeenCalledWith({
        where: { id: availabilityId },
        data: { isActive: false },
      });
    });

    it('should throw error if availability not found', async () => {
      mockPrisma.doctorAvailability.findFirst.mockResolvedValue(null);

      await expect(
        doctorProfileService.updateAvailabilityStatus(doctorId, availabilityId, false)
      ).rejects.toThrow('Availability record not found');
    });
  });
});
