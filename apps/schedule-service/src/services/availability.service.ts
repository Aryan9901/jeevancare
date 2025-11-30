import { PrismaClient } from '@aarogya/database';

const prisma = new PrismaClient();

export interface AvailabilityInput {
  doctorId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDurationMinutes?: number;
  isActive?: boolean;
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export class AvailabilityService {
  /**
   * Set doctor availability for a specific day
   */
  async setAvailability(data: AvailabilityInput) {
    // Check if availability already exists for this doctor and day
    const existing = await prisma.doctorAvailability.findFirst({
      where: {
        doctorId: data.doctorId,
        dayOfWeek: data.dayOfWeek,
      },
    });

    if (existing) {
      // Update existing availability
      return await prisma.doctorAvailability.update({
        where: { id: existing.id },
        data: {
          startTime: data.startTime,
          endTime: data.endTime,
          slotDurationMinutes: data.slotDurationMinutes || 30,
          isActive: data.isActive !== undefined ? data.isActive : true,
        },
      });
    }

    // Create new availability
    return await prisma.doctorAvailability.create({
      data: {
        doctorId: data.doctorId,
        dayOfWeek: data.dayOfWeek,
        startTime: data.startTime,
        endTime: data.endTime,
        slotDurationMinutes: data.slotDurationMinutes || 30,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
    });
  }

  /**
   * Get all availability records for a doctor
   */
  async getDoctorAvailability(doctorId: string) {
    return await prisma.doctorAvailability.findMany({
      where: { doctorId },
      orderBy: { dayOfWeek: 'asc' },
    });
  }

  /**
   * Update availability by ID
   */
  async updateAvailability(id: string, data: Partial<AvailabilityInput>) {
    return await prisma.doctorAvailability.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete availability by ID
   */
  async deleteAvailability(id: string) {
    return await prisma.doctorAvailability.delete({
      where: { id },
    });
  }

  /**
   * Get available time slots for a doctor on a specific date
   */
  async getAvailableSlots(doctorId: string, date: string): Promise<TimeSlot[]> {
    const targetDate = new Date(date);
    const dayOfWeek = targetDate.getDay();

    // Get doctor's availability for this day
    const availability = await prisma.doctorAvailability.findFirst({
      where: {
        doctorId,
        dayOfWeek,
        isActive: true,
      },
    });

    if (!availability) {
      return [];
    }

    // Generate all possible time slots
    const slots = this.generateTimeSlots(
      availability.startTime,
      availability.endTime,
      availability.slotDurationMinutes
    );

    // Get booked appointments for this date
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const bookedAppointments = await prisma.appointment.findMany({
      where: {
        doctorId,
        scheduledTime: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: {
          in: ['scheduled', 'confirmed', 'in_progress'],
        },
      },
      select: {
        scheduledTime: true,
        durationMinutes: true,
      },
    });

    // Mark slots as unavailable if they overlap with booked appointments
    return slots.map((slot) => {
      const slotStart = this.parseTimeToMinutes(slot.startTime);
      const slotEnd = this.parseTimeToMinutes(slot.endTime);

      const isBooked = bookedAppointments.some(
        (appointment: { scheduledTime: Date; durationMinutes: number }) => {
          const appointmentStart =
            appointment.scheduledTime.getHours() * 60 + appointment.scheduledTime.getMinutes();
          const appointmentEnd = appointmentStart + appointment.durationMinutes;

          // Check for overlap
          return slotStart < appointmentEnd && slotEnd > appointmentStart;
        }
      );

      return {
        ...slot,
        isAvailable: !isBooked,
      };
    });
  }

  /**
   * Generate time slots between start and end time
   */
  private generateTimeSlots(startTime: string, endTime: string, slotDuration: number): TimeSlot[] {
    const slots: TimeSlot[] = [];
    const startMinutes = this.parseTimeToMinutes(startTime);
    const endMinutes = this.parseTimeToMinutes(endTime);

    let currentMinutes = startMinutes;

    while (currentMinutes + slotDuration <= endMinutes) {
      const slotStartTime = this.formatMinutesToTime(currentMinutes);
      const slotEndTime = this.formatMinutesToTime(currentMinutes + slotDuration);

      slots.push({
        startTime: slotStartTime,
        endTime: slotEndTime,
        isAvailable: true,
      });

      currentMinutes += slotDuration;
    }

    return slots;
  }

  /**
   * Parse time string (HH:MM) to minutes since midnight
   */
  private parseTimeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  /**
   * Format minutes since midnight to time string (HH:MM)
   */
  private formatMinutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }

  /**
   * Check if a specific time slot is available
   */
  async isSlotAvailable(
    doctorId: string,
    scheduledTime: Date,
    durationMinutes: number
  ): Promise<boolean> {
    const dayOfWeek = scheduledTime.getDay();
    const timeString = `${scheduledTime.getHours().toString().padStart(2, '0')}:${scheduledTime.getMinutes().toString().padStart(2, '0')}`;

    // Check if doctor has availability for this day and time
    const availability = await prisma.doctorAvailability.findFirst({
      where: {
        doctorId,
        dayOfWeek,
        isActive: true,
      },
    });

    if (!availability) {
      return false;
    }

    // Check if the requested time falls within availability hours
    const requestedMinutes = this.parseTimeToMinutes(timeString);
    const startMinutes = this.parseTimeToMinutes(availability.startTime);
    const endMinutes = this.parseTimeToMinutes(availability.endTime);

    if (requestedMinutes < startMinutes || requestedMinutes + durationMinutes > endMinutes) {
      return false;
    }

    // Check for overlapping appointments
    const appointmentEnd = new Date(scheduledTime);
    appointmentEnd.setMinutes(appointmentEnd.getMinutes() + durationMinutes);

    const overlappingAppointments = await prisma.appointment.count({
      where: {
        doctorId,
        status: {
          in: ['scheduled', 'confirmed', 'in_progress'],
        },
        OR: [
          {
            // Existing appointment starts during the requested slot
            scheduledTime: {
              gte: scheduledTime,
              lt: appointmentEnd,
            },
          },
          {
            // Existing appointment ends during the requested slot
            AND: [
              {
                scheduledTime: {
                  lt: scheduledTime,
                },
              },
              // We need to check if scheduledTime + durationMinutes > scheduledTime
              // This is complex in Prisma, so we'll handle it with a raw query approach
            ],
          },
        ],
      },
    });

    return overlappingAppointments === 0;
  }
}

export const availabilityService = new AvailabilityService();
