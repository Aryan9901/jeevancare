import { getPrismaClient } from '@aarogya/database';
import {
  CreateDoctorProfileInput,
  UpdateDoctorProfileInput,
  DoctorFilterInput,
} from '../validators/doctor-profile.validator';

const prisma = getPrismaClient();

export class DoctorProfileService {
  /**
   * Create a doctor profile
   * @param userId - User ID
   * @param input - Doctor profile data
   * @returns Created doctor profile
   */
  async createDoctorProfile(userId: string, input: CreateDoctorProfileInput) {
    // Verify user exists and has doctor role
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { doctorProfile: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.role !== 'doctor') {
      throw new Error('User must have doctor role to create doctor profile');
    }

    if (user.doctorProfile) {
      throw new Error('Doctor profile already exists for this user');
    }

    // Check if license number is already in use
    const existingLicense = await prisma.doctorProfile.findUnique({
      where: { licenseNumber: input.licenseNumber },
    });

    if (existingLicense) {
      throw new Error('License number already in use');
    }

    // Create doctor profile
    const doctorProfile = await prisma.doctorProfile.create({
      data: {
        userId,
        specialization: input.specialization,
        licenseNumber: input.licenseNumber,
        qualifications: input.qualifications,
        experienceYears: input.experienceYears,
        languages: input.languages,
        consultationFee: input.consultationFee,
      },
    });

    return doctorProfile;
  }

  /**
   * Update doctor profile
   * @param userId - User ID
   * @param input - Updated doctor profile data
   * @returns Updated doctor profile
   */
  async updateDoctorProfile(userId: string, input: UpdateDoctorProfileInput) {
    // Verify doctor profile exists
    const doctorProfile = await prisma.doctorProfile.findUnique({
      where: { userId },
    });

    if (!doctorProfile) {
      throw new Error('Doctor profile not found');
    }

    // If updating license number, check it's not already in use
    if (input.licenseNumber && input.licenseNumber !== doctorProfile.licenseNumber) {
      const existingLicense = await prisma.doctorProfile.findUnique({
        where: { licenseNumber: input.licenseNumber },
      });

      if (existingLicense) {
        throw new Error('License number already in use');
      }
    }

    // Update doctor profile
    const updatedProfile = await prisma.doctorProfile.update({
      where: { userId },
      data: {
        specialization: input.specialization,
        licenseNumber: input.licenseNumber,
        qualifications: input.qualifications,
        experienceYears: input.experienceYears,
        languages: input.languages,
        consultationFee: input.consultationFee,
      },
    });

    return updatedProfile;
  }

  /**
   * Get doctor profile by user ID
   * @param userId - User ID
   * @returns Doctor profile
   */
  async getDoctorProfile(userId: string) {
    const doctorProfile = await prisma.doctorProfile.findUnique({
      where: { userId },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
    });

    if (!doctorProfile) {
      throw new Error('Doctor profile not found');
    }

    return doctorProfile;
  }

  /**
   * Get list of doctors with filtering
   * @param filters - Filter criteria
   * @returns List of doctors
   */
  async getDoctorList(filters: DoctorFilterInput) {
    const { specialization, language, page = 1, limit = 20 } = filters;

    const where: any = {};

    // Filter by specialization
    if (specialization) {
      where.specialization = {
        contains: specialization,
        mode: 'insensitive',
      };
    }

    // Filter by language
    if (language) {
      where.languages = {
        array_contains: language,
      };
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get doctors with pagination
    const [doctors, total] = await Promise.all([
      prisma.doctorProfile.findMany({
        where,
        include: {
          user: {
            include: {
              profile: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.doctorProfile.count({ where }),
    ]);

    return {
      doctors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Set doctor availability
   * @param doctorId - Doctor user ID
   * @param availabilityData - Availability schedule
   * @returns Created availability records
   */
  async setDoctorAvailability(
    doctorId: string,
    availabilityData: Array<{
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      slotDurationMinutes?: number;
    }>
  ) {
    // Verify doctor exists
    const doctor = await prisma.user.findUnique({
      where: { id: doctorId },
      include: { doctorProfile: true },
    });

    if (!doctor || !doctor.doctorProfile) {
      throw new Error('Doctor not found');
    }

    // Delete existing availability for the doctor
    await prisma.doctorAvailability.deleteMany({
      where: { doctorId },
    });

    // Create new availability records
    const availabilityRecords = await prisma.doctorAvailability.createMany({
      data: availabilityData.map((slot) => ({
        doctorId,
        dayOfWeek: slot.dayOfWeek,
        startTime: slot.startTime,
        endTime: slot.endTime,
        slotDurationMinutes: slot.slotDurationMinutes || 30,
        isActive: true,
      })),
    });

    return availabilityRecords;
  }

  /**
   * Get doctor availability
   * @param doctorId - Doctor user ID
   * @returns Doctor availability schedule
   */
  async getDoctorAvailability(doctorId: string) {
    const availability = await prisma.doctorAvailability.findMany({
      where: {
        doctorId,
        isActive: true,
      },
      orderBy: {
        dayOfWeek: 'asc',
      },
    });

    return availability;
  }

  /**
   * Update doctor availability status
   * @param doctorId - Doctor user ID
   * @param availabilityId - Availability record ID
   * @param isActive - Active status
   * @returns Updated availability record
   */
  async updateAvailabilityStatus(doctorId: string, availabilityId: string, isActive: boolean) {
    // Verify the availability belongs to the doctor
    const availability = await prisma.doctorAvailability.findFirst({
      where: {
        id: availabilityId,
        doctorId,
      },
    });

    if (!availability) {
      throw new Error('Availability record not found');
    }

    const updated = await prisma.doctorAvailability.update({
      where: { id: availabilityId },
      data: { isActive },
    });

    return updated;
  }
}
