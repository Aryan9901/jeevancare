import { Request, Response } from 'express';
import { appointmentService } from '../services/appointment.service';
import { AppointmentStatus } from '@aarogya/database';

export class AppointmentController {
  /**
   * Create a new appointment
   * POST /api/appointments
   */
  async createAppointment(req: Request, res: Response) {
    try {
      const appointment = await appointmentService.createAppointment(req.body);

      return res.status(201).json({
        success: true,
        data: appointment,
      });
    } catch (error) {
      console.error('Error creating appointment:', error);

      const errorMessage = error instanceof Error ? error.message : 'Failed to create appointment';

      // Handle specific error cases
      if (errorMessage.includes('not available')) {
        return res.status(422).json({
          success: false,
          error: {
            code: 'APPOINTMENT_SLOT_UNAVAILABLE',
            message: errorMessage,
            timestamp: new Date().toISOString(),
          },
        });
      }

      if (errorMessage.includes('Invalid patient') || errorMessage.includes('Invalid doctor')) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: errorMessage,
            timestamp: new Date().toISOString(),
          },
        });
      }

      if (errorMessage.includes('must be in the future')) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: errorMessage,
            timestamp: new Date().toISOString(),
          },
        });
      }

      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create appointment',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Get appointment by ID
   * GET /api/appointments/:id
   */
  async getAppointmentById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const appointment = await appointmentService.getAppointmentById(id);

      return res.status(200).json({
        success: true,
        data: appointment,
      });
    } catch (error) {
      console.error('Error fetching appointment:', error);

      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch appointment';

      if (errorMessage.includes('not found')) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'APPOINTMENT_NOT_FOUND',
            message: errorMessage,
            timestamp: new Date().toISOString(),
          },
        });
      }

      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch appointment',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Get appointments with filters
   * GET /api/appointments
   */
  async getAppointments(req: Request, res: Response) {
    try {
      const { patientId, doctorId, facilitatorId, nodalCenterId, status, startDate, endDate } =
        req.query;

      const filters: any = {};

      if (patientId) filters.patientId = patientId as string;
      if (doctorId) filters.doctorId = doctorId as string;
      if (facilitatorId) filters.facilitatorId = facilitatorId as string;
      if (nodalCenterId) filters.nodalCenterId = nodalCenterId as string;
      if (status) filters.status = status as AppointmentStatus;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const appointments = await appointmentService.getAppointments(filters);

      return res.status(200).json({
        success: true,
        data: appointments,
      });
    } catch (error) {
      console.error('Error fetching appointments:', error);

      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch appointments',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Get appointments by doctor ID
   * GET /api/appointments/doctor/:doctorId
   */
  async getAppointmentsByDoctor(req: Request, res: Response) {
    try {
      const { doctorId } = req.params;
      const { status, startDate, endDate } = req.query;

      const filters: any = { doctorId };

      if (status) filters.status = status as AppointmentStatus;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const appointments = await appointmentService.getAppointments(filters);

      return res.status(200).json({
        success: true,
        data: appointments,
      });
    } catch (error) {
      console.error('Error fetching doctor appointments:', error);

      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch doctor appointments',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Get appointments by patient ID
   * GET /api/appointments/patient/:patientId
   */
  async getAppointmentsByPatient(req: Request, res: Response) {
    try {
      const { patientId } = req.params;
      const { status, startDate, endDate } = req.query;

      const filters: any = { patientId };

      if (status) filters.status = status as AppointmentStatus;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const appointments = await appointmentService.getAppointments(filters);

      return res.status(200).json({
        success: true,
        data: appointments,
      });
    } catch (error) {
      console.error('Error fetching patient appointments:', error);

      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch patient appointments',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Update appointment
   * PUT /api/appointments/:id
   */
  async updateAppointment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const appointment = await appointmentService.updateAppointment(id, req.body);

      return res.status(200).json({
        success: true,
        data: appointment,
      });
    } catch (error) {
      console.error('Error updating appointment:', error);

      const errorMessage = error instanceof Error ? error.message : 'Failed to update appointment';

      if (errorMessage.includes('not found')) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'APPOINTMENT_NOT_FOUND',
            message: errorMessage,
            timestamp: new Date().toISOString(),
          },
        });
      }

      if (errorMessage.includes('not available')) {
        return res.status(422).json({
          success: false,
          error: {
            code: 'APPOINTMENT_SLOT_UNAVAILABLE',
            message: errorMessage,
            timestamp: new Date().toISOString(),
          },
        });
      }

      if (errorMessage.includes('must be in the future')) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: errorMessage,
            timestamp: new Date().toISOString(),
          },
        });
      }

      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update appointment',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Cancel appointment
   * DELETE /api/appointments/:id
   */
  async cancelAppointment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { cancellationReason } = req.body;

      const appointment = await appointmentService.cancelAppointment(id, cancellationReason);

      return res.status(200).json({
        success: true,
        data: appointment,
        message: 'Appointment cancelled successfully',
      });
    } catch (error) {
      console.error('Error cancelling appointment:', error);

      const errorMessage = error instanceof Error ? error.message : 'Failed to cancel appointment';

      if (errorMessage.includes('not found')) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'APPOINTMENT_NOT_FOUND',
            message: errorMessage,
            timestamp: new Date().toISOString(),
          },
        });
      }

      if (errorMessage.includes('already cancelled') || errorMessage.includes('Cannot cancel')) {
        return res.status(422).json({
          success: false,
          error: {
            code: 'INVALID_OPERATION',
            message: errorMessage,
            timestamp: new Date().toISOString(),
          },
        });
      }

      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to cancel appointment',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Get upcoming appointments for reminders
   * GET /api/appointments/reminders/upcoming
   */
  async getUpcomingReminders(req: Request, res: Response) {
    try {
      const { hoursAhead } = req.query;
      const hours = hoursAhead ? parseInt(hoursAhead as string, 10) : 24;

      const appointments = await appointmentService.getUpcomingAppointmentsForReminders(hours);

      return res.status(200).json({
        success: true,
        data: appointments,
      });
    } catch (error) {
      console.error('Error fetching upcoming reminders:', error);

      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch upcoming reminders',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Mark reminder as sent
   * POST /api/appointments/:id/reminder-sent
   */
  async markReminderSent(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await appointmentService.markReminderSent(id);

      return res.status(200).json({
        success: true,
        message: 'Reminder marked as sent',
      });
    } catch (error) {
      console.error('Error marking reminder as sent:', error);

      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to mark reminder as sent',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Get doctor appointment statistics
   * GET /api/appointments/doctor/:doctorId/stats
   */
  async getDoctorStats(req: Request, res: Response) {
    try {
      const { doctorId } = req.params;
      const { startDate, endDate } = req.query;

      const filters: any = {};
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const stats = await appointmentService.getDoctorAppointmentStats(
        doctorId,
        filters.startDate,
        filters.endDate
      );

      return res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      console.error('Error fetching doctor stats:', error);

      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch doctor statistics',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
}

export const appointmentController = new AppointmentController();
