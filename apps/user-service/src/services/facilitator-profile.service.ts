import { getPrismaClient } from '@aarogya/database';
import {
  CreateFacilitatorProfileInput,
  UpdateFacilitatorProfileInput,
  FacilitatorFilterInput,
} from '../validators/facilitator-profile.validator';

const prisma = getPrismaClient();

export class FacilitatorProfileService {
  /**
   * Create a facilitator profile
   * @param userId - User ID
   * @param input - Facilitator profile data
   * @returns Created facilitator profile
   */
  async createFacilitatorProfile(userId: string, input: CreateFacilitatorProfileInput) {
    // Verify user exists and has facilitator role
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { facilitatorProfile: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.role !== 'facilitator') {
      throw new Error('User must have facilitator role to create facilitator profile');
    }

    if (user.facilitatorProfile) {
      throw new Error('Facilitator profile already exists for this user');
    }

    // If nodal center ID is provided, verify it exists
    if (input.nodalCenterId) {
      const nodalCenter = await prisma.nodalCenter.findUnique({
        where: { id: input.nodalCenterId },
      });

      if (!nodalCenter) {
        throw new Error('Nodal center not found');
      }

      if (!nodalCenter.isActive) {
        throw new Error('Nodal center is not active');
      }
    }

    // Create facilitator profile
    const facilitatorProfile = await prisma.facilitatorProfile.create({
      data: {
        userId,
        nodalCenterId: input.nodalCenterId,
        trainingCompleted: input.trainingCompleted || false,
      },
    });

    return facilitatorProfile;
  }

  /**
   * Update facilitator profile
   * @param userId - User ID
   * @param input - Updated facilitator profile data
   * @returns Updated facilitator profile
   */
  async updateFacilitatorProfile(userId: string, input: UpdateFacilitatorProfileInput) {
    // Verify facilitator profile exists
    const facilitatorProfile = await prisma.facilitatorProfile.findUnique({
      where: { userId },
    });

    if (!facilitatorProfile) {
      throw new Error('Facilitator profile not found');
    }

    // If updating nodal center, verify it exists and is active
    if (input.nodalCenterId) {
      const nodalCenter = await prisma.nodalCenter.findUnique({
        where: { id: input.nodalCenterId },
      });

      if (!nodalCenter) {
        throw new Error('Nodal center not found');
      }

      if (!nodalCenter.isActive) {
        throw new Error('Nodal center is not active');
      }
    }

    // Update facilitator profile
    const updatedProfile = await prisma.facilitatorProfile.update({
      where: { userId },
      data: {
        nodalCenterId: input.nodalCenterId,
        trainingCompleted: input.trainingCompleted,
      },
    });

    return updatedProfile;
  }

  /**
   * Get facilitator profile by user ID
   * @param userId - User ID
   * @returns Facilitator profile
   */
  async getFacilitatorProfile(userId: string) {
    const facilitatorProfile = await prisma.facilitatorProfile.findUnique({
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

    if (!facilitatorProfile) {
      throw new Error('Facilitator profile not found');
    }

    return facilitatorProfile;
  }

  /**
   * Get list of facilitators with filtering
   * @param filters - Filter criteria
   * @returns List of facilitators
   */
  async getFacilitatorList(filters: FacilitatorFilterInput) {
    const { nodalCenterId, trainingCompleted, page = 1, limit = 20 } = filters;

    const where: any = {};

    // Filter by nodal center
    if (nodalCenterId) {
      where.nodalCenterId = nodalCenterId;
    }

    // Filter by training completion status
    if (trainingCompleted !== undefined) {
      where.trainingCompleted = trainingCompleted;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get facilitators with pagination
    const [facilitators, total] = await Promise.all([
      prisma.facilitatorProfile.findMany({
        where,
        include: {
          user: {
            include: {
              profile: true,
            },
          },
          nodalCenter: true,
        },
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.facilitatorProfile.count({ where }),
    ]);

    return {
      facilitators,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get facilitators by nodal center
   * @param nodalCenterId - Nodal center ID
   * @returns List of facilitators at the nodal center
   */
  async getFacilitatorsByNodalCenter(nodalCenterId: string) {
    // Verify nodal center exists
    const nodalCenter = await prisma.nodalCenter.findUnique({
      where: { id: nodalCenterId },
    });

    if (!nodalCenter) {
      throw new Error('Nodal center not found');
    }

    const facilitators = await prisma.facilitatorProfile.findMany({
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

    return facilitators;
  }
}
