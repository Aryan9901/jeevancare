import { PrismaClient, AppointmentStatus } from '@aarogya/database';
import { availabilityService } from './availability.service';

const prisma = new PrismaClient();

export interface AppointmentInput {
  patientId: string;
  doctorId: string;
  facilitatorId?: string;
  nodalCenterId?: string;
  scheduledTime: Date;
  durationMinutes?: number;
}

export interface AppointmentUpdateInput {
  scheduledTime?: Date;
  durationMinutes?: number;
  status?: AppointmentStatus;
  cancellationReason?: string;
}

export interface AppointmentFilters {
  patientId?: string;
  doctorId?: string;
  facilitatorId?: string;
  nodalCenterId?: string;
  status?: AppointmentStatus;
  startDate?: Date;
  endDate?: Date;
}

export class AppointmentService {
  /**
   * Create a new appointment with validation
   */
  async createAppointment(data: AppointmentInput) {
    const {
      patientId,
      doctorId,
      scheduledTime,
      durationMinutes = 30,
      facilitatorId,
      nodalCenterId,
    } = data;

    // Validate that the scheduled time is in the future
    if (scheduledTime <= new Date()) {
      throw new Error('Scheduled time must be in the future');
    }

    // Check if the slot is available
    const isAvailable = await availabilityService.isSlotAvailable(
      doctorId,
      scheduledTime,
      durationMinutes
    );

    if (!isAvailable) {
      throw new Error('The selected time slot is not available');
    }

    // Verify patient exists
    const patient = await prisma.user.findUnique({
      where: { id: patientId },
    });

    if (!patient || patient.role !== 'patient') {
      throw new Error('Invalid patient ID');
    }

    // Verify doctor exists
    const doctor = await prisma.user.findUnique({
      where: { id: doctorId },
    });

    if (!doctor || doctor.role !== 'doctor') {
      throw new Error('Invalid doctor ID');
    }

    // Create the appointment
    const appointment = await prisma.appointment.create({
      data: {
        patientId,
        doctorId,
        facilitatorId,
        nodalCenterId,
        scheduledTime,
        durationMinutes,
        status: 'scheduled',
      },
      include: {
        patient: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        doctor: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
            doctorProfile: {
              select: {
                specialization: true,
              },
            },
          },
        },
      },
    });

    return appointment;
  }

  /**
   * Get appointment by ID
   */
  async getAppointmentById(id: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                gender: true,
                dateOfBirth: true,
              },
            },
          },
        },
        doctor: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
            doctorProfile: {
              select: {
                specialization: true,
                languages: true,
              },
            },
          },
        },
        facilitator: {
          select: {
            id: true,
            userId: true,
            user: {
              select: {
                profile: {
                  select: {
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
          },
        },
        nodalCenter: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
        consultation: true,
      },
    });

    if (!appointment) {
      throw new Error('Appointment not found');
    }

    return appointment;
  }

  /**
   * Get appointments with filters
   */
  async getAppointments(filters: AppointmentFilters) {
    const { patientId, doctorId, facilitatorId, nodalCenterId, status, startDate, endDate } =
      filters;

    const where: any = {};

    if (patientId) where.patientId = patientId;
    if (doctorId) where.doctorId = doctorId;
    if (facilitatorId) where.facilitatorId = facilitatorId;
    if (nodalCenterId) where.nodalCenterId = nodalCenterId;
    if (status) where.status = status;

    if (startDate || endDate) {
      where.scheduledTime = {};
      if (startDate) where.scheduledTime.gte = startDate;
      if (endDate) where.scheduledTime.lte = endDate;
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        patient: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        doctor: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
            doctorProfile: {
              select: {
                specialization: true,
              },
            },
          },
        },
        nodalCenter: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        scheduledTime: 'asc',
      },
    });

    return appointments;
  }

  /**
   * Update appointment
   */
  async updateAppointment(id: string, data: AppointmentUpdateInput) {
    const { scheduledTime, durationMinutes, status, cancellationReason } = data;

    // Get existing appointment
    const existing = await prisma.appointment.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error('Appointment not found');
    }

    // If rescheduling, validate the new time slot
    if (scheduledTime && scheduledTime.getTime() !== existing.scheduledTime.getTime()) {
      const newDuration = durationMinutes || existing.durationMinutes;

      // Validate that the new scheduled time is in the future
      if (scheduledTime <= new Date()) {
        throw new Error('Scheduled time must be in the future');
      }

      // Check if the new slot is available
      const isAvailable = await availabilityService.isSlotAvailable(
        existing.doctorId,
        scheduledTime,
        newDuration
      );

      if (!isAvailable) {
        throw new Error('The selected time slot is not available');
      }
    }

    // Update the appointment
    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        ...(scheduledTime && { scheduledTime }),
        ...(durationMinutes && { durationMinutes }),
        ...(status && { status }),
        ...(cancellationReason && { cancellationReason }),
      },
      include: {
        patient: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        doctor: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
            doctorProfile: {
              select: {
                specialization: true,
              },
            },
          },
        },
      },
    });

    return updated;
  }

  /**
   * Cancel appointment
   */
  async cancelAppointment(id: string, cancellationReason?: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new Error('Appointment not found');
    }

    if (appointment.status === 'cancelled') {
      throw new Error('Appointment is already cancelled');
    }

    if (appointment.status === 'completed') {
      throw new Error('Cannot cancel a completed appointment');
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        status: 'cancelled',
        cancellationReason,
      },
    });

    return updated;
  }

  /**
   * Get upcoming appointments for reminder scheduling
   */
  async getUpcomingAppointmentsForReminders(hoursAhead: number = 24) {
    const now = new Date();
    const futureTime = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);

    const appointments = await prisma.appointment.findMany({
      where: {
        scheduledTime: {
          gte: now,
          lte: futureTime,
        },
        status: {
          in: ['scheduled', 'confirmed'],
        },
        reminderSent: false,
      },
      include: {
        patient: {
          select: {
            id: true,
            email: true,
            phone: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                languagePreference: true,
              },
            },
          },
        },
        doctor: {
          select: {
            id: true,
            email: true,
            phone: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
            doctorProfile: {
              select: {
                specialization: true,
              },
            },
          },
        },
        facilitator: {
          select: {
            userId: true,
            user: {
              select: {
                email: true,
                phone: true,
              },
            },
          },
        },
      },
    });

    return appointments;
  }

  /**
   * Mark reminder as sent
   */
  async markReminderSent(id: string) {
    await prisma.appointment.update({
      where: { id },
      data: {
        reminderSent: true,
      },
    });
  }

  /**
   * Get appointment statistics for a doctor
   */
  async getDoctorAppointmentStats(doctorId: string, startDate?: Date, endDate?: Date) {
    const where: any = { doctorId };

    if (startDate || endDate) {
      where.scheduledTime = {};
      if (startDate) where.scheduledTime.gte = startDate;
      if (endDate) where.scheduledTime.lte = endDate;
    }

    const [total, scheduled, confirmed, inProgress, completed, cancelled] = await Promise.all([
      prisma.appointment.count({ where }),
      prisma.appointment.count({ where: { ...where, status: 'scheduled' } }),
      prisma.appointment.count({ where: { ...where, status: 'confirmed' } }),
      prisma.appointment.count({ where: { ...where, status: 'in_progress' } }),
      prisma.appointment.count({ where: { ...where, status: 'completed' } }),
      prisma.appointment.count({ where: { ...where, status: 'cancelled' } }),
    ]);

    return {
      total,
      byStatus: {
        scheduled,
        confirmed,
        inProgress,
        completed,
        cancelled,
      },
    };
  }
}

export const appointmentService = new AppointmentService();
