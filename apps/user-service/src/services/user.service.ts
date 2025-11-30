import { getPrismaClient } from '@aarogya/database';
import { hashPassword } from '../utils/password.util';
import { UpdateProfileInput, ChangePasswordInput } from '../validators/user.validator';

const prisma = getPrismaClient();

export class UserService {
  /**
   * Get user profile by user ID
   * @param userId - User ID
   * @returns User profile data
   */
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        doctorProfile: true,
        facilitatorProfile: {
          include: {
            nodalCenter: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Remove sensitive data
    const { passwordHash, mfaSecret, ...userWithoutSensitive } = user;

    return userWithoutSensitive;
  }

  /**
   * Update user profile
   * @param userId - User ID
   * @param input - Profile update data
   * @returns Updated profile
   */
  async updateProfile(userId: string, input: UpdateProfileInput) {
    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Update user profile
    const updatedProfile = await prisma.userProfile.update({
      where: { userId },
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
        gender: input.gender,
        languagePreference: input.languagePreference,
        address: input.address,
      },
    });

    // Update phone if provided
    if (input.phone) {
      await prisma.user.update({
        where: { id: userId },
        data: { phone: input.phone },
      });
    }

    return updatedProfile;
  }

  /**
   * Change user password
   * @param userId - User ID
   * @param input - Password change data
   */
  async changePassword(userId: string, input: ChangePasswordInput) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Hash new password
    const newPasswordHash = await hashPassword(input.newPassword);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash },
    });
  }
}
