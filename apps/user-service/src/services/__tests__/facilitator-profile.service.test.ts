// Mock dependencies BEFORE imports
const mockPrisma: any = {
  user: {
    findUnique: jest.fn(),
  },
  facilitatorProfile: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
  },
  nodalCenter: {
    findUnique: jest.fn(),
  },
};

jest.mock('@aarogya/database', () => ({
  getPrismaClient: jest.fn(() => mockPrisma),
}));

import { it } from 'zod/v4/locales';
import { it } from 'zod/v4/locales';
import { describe } from 'node:test';
import { it } from 'zod/v4/locales';
import { it } from 'zod/v4/locales';
import { describe } from 'node:test';
import { it } from 'zod/v4/locales';
import { it } from 'zod/v4/locales';
import { describe } from 'node:test';
import { it } from 'zod/v4/locales';
import { it } from 'zod/v4/locales';
import { it } from 'zod/v4/locales';
import { it } from 'zod/v4/locales';
import { describe } from 'node:test';
import { it } from 'zod/v4/locales';
import { it } from 'zod/v4/locales';
import { it } from 'zod/v4/locales';
import { it } from 'zod/v4/locales';
import { it } from 'zod/v4/locales';
import { it } from 'zod/v4/locales';
import { it } from 'zod/v4/locales';
import { describe } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';
import { FacilitatorProfileService } from '../facilitator-profile.service';

describe('FacilitatorProfileService', () => {
  let facilitatorProfileService: FacilitatorProfileService;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    facilitatorProfileService = new FacilitatorProfileService();
  });

  describe('createFacilitatorProfile', () => {
    const userId = 'user-123';
    const input = {
      nodalCenterId: 'nodal-center-123',
      trainingCompleted: true,
    };

    it('should create facilitator profile successfully', async () => {
      const mockUser = {
        id: userId,
        role: 'facilitator',
        facilitatorProfile: null,
      };

      const mockNodalCenter = {
        id: input.nodalCenterId,
        name: 'Test Nodal Center',
        isActive: true,
      };

      const mockCreatedProfile = {
        id: 'profile-123',
        userId,
        ...input,
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.nodalCenter.findUnique.mockResolvedValue(mockNodalCenter);
      mockPrisma.facilitatorProfile.create.mockResolvedValue(mockCreatedProfile);

      const result = await facilitatorProfileService.createFacilitatorProfile(userId, input);

      expect(result).toEqual(mockCreatedProfile);
      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
        include: { facilitatorProfile: true },
      });
      expect(mockPrisma.facilitatorProfile.create).toHaveBeenCalledWith({
        data: {
          userId,
          nodalCenterId: input.nodalCenterId,
          trainingCompleted: input.trainingCompleted,
        },
      });
    });

    it('should create facilitator profile without nodal center', async () => {
      const mockUser = {
        id: userId,
        role: 'facilitator',
        facilitatorProfile: null,
      };

      const inputWithoutNodalCenter = {
        trainingCompleted: false,
      };

      const mockCreatedProfile = {
        id: 'profile-123',
        userId,
        nodalCenterId: null,
        trainingCompleted: false,
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.facilitatorProfile.create.mockResolvedValue(mockCreatedProfile);

      const result = await facilitatorProfileService.createFacilitatorProfile(
        userId,
        inputWithoutNodalCenter
      );

      expect(result).toEqual(mockCreatedProfile);
      expect(mockPrisma.nodalCenter.findUnique).not.toHaveBeenCalled();
    });

    it('should throw error if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(
        facilitatorProfileService.createFacilitatorProfile(userId, input)
      ).rejects.toThrow('User not found');
    });

    it('should throw error if user is not a facilitator', async () => {
      const mockUser = {
        id: userId,
        role: 'patient',
        facilitatorProfile: null,
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        facilitatorProfileService.createFacilitatorProfile(userId, input)
      ).rejects.toThrow('User must have facilitator role to create facilitator profile');
    });

    it('should throw error if facilitator profile already exists', async () => {
      const mockUser = {
        id: userId,
        role: 'facilitator',
        facilitatorProfile: { id: 'existing-profile' },
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        facilitatorProfileService.createFacilitatorProfile(userId, input)
      ).rejects.toThrow('Facilitator profile already exists for this user');
    });

    it('should throw error if nodal center not found', async () => {
      const mockUser = {
        id: userId,
        role: 'facilitator',
        facilitatorProfile: null,
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.nodalCenter.findUnique.mockResolvedValue(null);

      await expect(
        facilitatorProfileService.createFacilitatorProfile(userId, input)
      ).rejects.toThrow('Nodal center not found');
    });

    it('should throw error if nodal center is not active', async () => {
      const mockUser = {
        id: userId,
        role: 'facilitator',
        facilitatorProfile: null,
      };

      const mockNodalCenter = {
        id: input.nodalCenterId,
        name: 'Test Nodal Center',
        isActive: false,
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.nodalCenter.findUnique.mockResolvedValue(mockNodalCenter);

      await expect(
        facilitatorProfileService.createFacilitatorProfile(userId, input)
      ).rejects.toThrow('Nodal center is not active');
    });
  });

  describe('updateFacilitatorProfile', () => {
    const userId = 'user-123';
    const input = {
      nodalCenterId: 'nodal-center-456',
      trainingCompleted: true,
    };

    it('should update facilitator profile successfully', async () => {
      const mockExistingProfile = {
        id: 'profile-123',
        userId,
        nodalCenterId: 'nodal-center-123',
        trainingCompleted: false,
      };

      const mockNodalCenter = {
        id: input.nodalCenterId,
        name: 'New Nodal Center',
        isActive: true,
      };

      const mockUpdatedProfile = {
        ...mockExistingProfile,
        ...input,
      };

      mockPrisma.facilitatorProfile.findUnique.mockResolvedValue(mockExistingProfile);
      mockPrisma.nodalCenter.findUnique.mockResolvedValue(mockNodalCenter);
      mockPrisma.facilitatorProfile.update.mockResolvedValue(mockUpdatedProfile);

      const result = await facilitatorProfileService.updateFacilitatorProfile(userId, input);

      expect(result).toEqual(mockUpdatedProfile);
      expect(mockPrisma.facilitatorProfile.update).toHaveBeenCalledWith({
        where: { userId },
        data: input,
      });
    });

    it('should throw error if facilitator profile not found', async () => {
      mockPrisma.facilitatorProfile.findUnique.mockResolvedValue(null);

      await expect(
        facilitatorProfileService.updateFacilitatorProfile(userId, input)
      ).rejects.toThrow('Facilitator profile not found');
    });

    it('should throw error if nodal center not found', async () => {
      const mockExistingProfile = {
        id: 'profile-123',
        userId,
      };

      mockPrisma.facilitatorProfile.findUnique.mockResolvedValue(mockExistingProfile);
      mockPrisma.nodalCenter.findUnique.mockResolvedValue(null);

      await expect(
        facilitatorProfileService.updateFacilitatorProfile(userId, input)
      ).rejects.toThrow('Nodal center not found');
    });

    it('should throw error if nodal center is not active', async () => {
      const mockExistingProfile = {
        id: 'profile-123',
        userId,
      };

      const mockNodalCenter = {
        id: input.nodalCenterId,
        isActive: false,
      };

      mockPrisma.facilitatorProfile.findUnique.mockResolvedValue(mockExistingProfile);
      mockPrisma.nodalCenter.findUnique.mockResolvedValue(mockNodalCenter);

      await expect(
        facilitatorProfileService.updateFacilitatorProfile(userId, input)
      ).rejects.toThrow('Nodal center is not active');
    });
  });

  describe('getFacilitatorProfile', () => {
    const userId = 'user-123';

    it('should get facilitator profile successfully', async () => {
      const mockProfile = {
        id: 'profile-123',
        userId,
        nodalCenterId: 'nodal-center-123',
        trainingCompleted: true,
        user: {
          id: userId,
          email: 'facilitator@example.com',
          profile: {
            firstName: 'Jane',
            lastName: 'Smith',
          },
        },
        nodalCenter: {
          id: 'nodal-center-123',
          name: 'Test Nodal Center',
        },
      };

      mockPrisma.facilitatorProfile.findUnique.mockResolvedValue(mockProfile);

      const result = await facilitatorProfileService.getFacilitatorProfile(userId);

      expect(result).toEqual(mockProfile);
      expect(mockPrisma.facilitatorProfile.findUnique).toHaveBeenCalledWith({
        where: { userId },
        include: {
          user: {
            include: {
              profile: true,
            },
          },
          nodalCenter: true,
        },
      });
    });

    it('should throw error if facilitator profile not found', async () => {
      mockPrisma.facilitatorProfile.findUnique.mockResolvedValue(null);

      await expect(facilitatorProfileService.getFacilitatorProfile(userId)).rejects.toThrow(
        'Facilitator profile not found'
      );
    });
  });

  describe('getFacilitatorList', () => {
    it('should get facilitator list with filters', async () => {
      const filters = {
        nodalCenterId: 'nodal-center-123',
        trainingCompleted: true,
        page: 1,
        limit: 10,
      };

      const mockFacilitators = [
        {
          id: 'profile-1',
          nodalCenterId: 'nodal-center-123',
          trainingCompleted: true,
          user: { id: 'user-1', profile: { firstName: 'Jane' } },
          nodalCenter: { id: 'nodal-center-123', name: 'Test Center' },
        },
        {
          id: 'profile-2',
          nodalCenterId: 'nodal-center-123',
          trainingCompleted: true,
          user: { id: 'user-2', profile: { firstName: 'John' } },
          nodalCenter: { id: 'nodal-center-123', name: 'Test Center' },
        },
      ];

      mockPrisma.facilitatorProfile.findMany.mockResolvedValue(mockFacilitators);
      mockPrisma.facilitatorProfile.count.mockResolvedValue(2);

      const result = await facilitatorProfileService.getFacilitatorList(filters);

      expect(result.facilitators).toEqual(mockFacilitators);
      expect(result.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1,
      });
    });

    it('should get facilitator list without filters', async () => {
      const filters = {};

      mockPrisma.facilitatorProfile.findMany.mockResolvedValue([]);
      mockPrisma.facilitatorProfile.count.mockResolvedValue(0);

      const result = await facilitatorProfileService.getFacilitatorList(filters);

      expect(result.facilitators).toEqual([]);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.limit).toBe(20);
    });
  });

  describe('getFacilitatorsByNodalCenter', () => {
    const nodalCenterId = 'nodal-center-123';

    it('should get facilitators by nodal center successfully', async () => {
      const mockNodalCenter = {
        id: nodalCenterId,
        name: 'Test Nodal Center',
        isActive: true,
      };

      const mockFacilitators = [
        {
          id: 'profile-1',
          nodalCenterId,
          user: { id: 'user-1', profile: { firstName: 'Jane' } },
        },
        {
          id: 'profile-2',
          nodalCenterId,
          user: { id: 'user-2', profile: { firstName: 'John' } },
        },
      ];

      mockPrisma.nodalCenter.findUnique.mockResolvedValue(mockNodalCenter);
      mockPrisma.facilitatorProfile.findMany.mockResolvedValue(mockFacilitators);

      const result = await facilitatorProfileService.getFacilitatorsByNodalCenter(nodalCenterId);

      expect(result).toEqual(mockFacilitators);
      expect(mockPrisma.facilitatorProfile.findMany).toHaveBeenCalledWith({
        where: {
          nodalCenterId,
        },
        include: {
          user: {
            include: {
              profile: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });

    it('should throw error if nodal center not found', async () => {
      mockPrisma.nodalCenter.findUnique.mockResolvedValue(null);

      await expect(
        facilitatorProfileService.getFacilitatorsByNodalCenter(nodalCenterId)
      ).rejects.toThrow('Nodal center not found');
    });
  });
});
