import { Request, Response } from 'express';
import { availabilityService } from '../services/availability.service';

export class AvailabilityController {
  /**
   * Set doctor availability
   * POST /api/schedule/availability
   */
  async setAvailability(req: Request, res: Response) {
    try {
      const doctorId = req.user?.id;

      if (!doctorId) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
            timestamp: new Date().toISOString(),
          },
        });
      }

      const availability = await availabilityService.setAvailability({
        doctorId,
        ...req.body,
      });

      return res.status(201).json({
        success: true,
        data: availability,
      });
    } catch (error) {
      console.error('Error setting availability:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to set availability',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Get doctor availability
   * GET /api/schedule/availability/:doctorId
   */
  async getDoctorAvailability(req: Request, res: Response) {
    try {
      const { doctorId } = req.params;

      const availability = await availabilityService.getDoctorAvailability(doctorId);

      return res.status(200).json({
        success: true,
        data: availability,
      });
    } catch (error) {
      console.error('Error fetching availability:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch availability',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Update availability
   * PUT /api/schedule/availability/:id
   */
  async updateAvailability(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const doctorId = req.user?.id;

      // Verify the availability belongs to the authenticated doctor
      const existing = await availabilityService.getDoctorAvailability(doctorId!);
      const availabilityRecord = existing.find((a: { id: string }) => a.id === id);

      if (!availabilityRecord) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Availability record not found',
            timestamp: new Date().toISOString(),
          },
        });
      }

      const updated = await availabilityService.updateAvailability(id, req.body);

      return res.status(200).json({
        success: true,
        data: updated,
      });
    } catch (error) {
      console.error('Error updating availability:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update availability',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Delete availability
   * DELETE /api/schedule/availability/:id
   */
  async deleteAvailability(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const doctorId = req.user?.id;

      // Verify the availability belongs to the authenticated doctor
      const existing = await availabilityService.getDoctorAvailability(doctorId!);
      const availabilityRecord = existing.find((a: { id: string }) => a.id === id);

      if (!availabilityRecord) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Availability record not found',
            timestamp: new Date().toISOString(),
          },
        });
      }

      await availabilityService.deleteAvailability(id);

      return res.status(200).json({
        success: true,
        message: 'Availability deleted successfully',
      });
    } catch (error) {
      console.error('Error deleting availability:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete availability',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  /**
   * Get available time slots for a doctor on a specific date
   * GET /api/schedule/availability/:doctorId/slots?date=YYYY-MM-DD
   */
  async getAvailableSlots(req: Request, res: Response) {
    try {
      const { doctorId } = req.params;
      const { date } = req.query as { date: string };

      const slots = await availabilityService.getAvailableSlots(doctorId, date);

      return res.status(200).json({
        success: true,
        data: {
          date,
          doctorId,
          slots,
        },
      });
    } catch (error) {
      console.error('Error fetching available slots:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch available slots',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
}

export const availabilityController = new AvailabilityController();
