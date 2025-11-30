import { Request, Response } from 'express';
import { DoctorProfileService } from '../services/doctor-profile.service';
import {
  CreateDoctorProfileInput,
  UpdateDoctorProfileInput,
  DoctorFilterInput,
  SetAvailabilityInput,
  UpdateAvailabilityStatusInput,
} from '../validators/doctor-profile.validator';

const doctorProfileService = new DoctorProfileService();

export class DoctorProfileController {
  /**
   * Create doctor profile
   */
  async createProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
          },
        });
        return;
      }

      const input: CreateDoctorProfileInput = req.body;
      const doctorProfile = await doctorProfileService.createDoctorProfile(req.user.userId, input);

      res.status(201).json({
        success: true,
        data: doctorProfile,
        message: 'Doctor profile created successfully',
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to create doctor profile';

      const statusCode =
        errorMessage.includes('already exists') || errorMessage.includes('already in use')
          ? 409
          : 400;

      res.status(statusCode).json({
        success: false,
        error: {
          code: 'PROFILE_CREATION_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Update doctor profile
   */
  async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
          },
        });
        return;
      }

      const input: UpdateDoctorProfileInput = req.body;
      const updatedProfile = await doctorProfileService.updateDoctorProfile(req.user.userId, input);

      res.status(200).json({
        success: true,
        data: updatedProfile,
        message: 'Doctor profile updated successfully',
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to update doctor profile';

      const statusCode = errorMessage.includes('not found') ? 404 : 400;

      res.status(statusCode).json({
        success: false,
        error: {
          code: 'PROFILE_UPDATE_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Get doctor profile
   */
  async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.params.doctorId || req.user?.userId;

      if (!userId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_REQUEST',
            message: 'Doctor ID is required',
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
          },
        });
        return;
      }

      const doctorProfile = await doctorProfileService.getDoctorProfile(userId);

      res.status(200).json({
        success: true,
        data: doctorProfile,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get doctor profile';

      res.status(404).json({
        success: false,
        error: {
          code: 'PROFILE_NOT_FOUND',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Get list of doctors with filters
   */
  async getDoctorList(req: Request, res: Response): Promise<void> {
    try {
      const filters: DoctorFilterInput = req.query;
      const result = await doctorProfileService.getDoctorList(filters);

      res.status(200).json({
        success: true,
        data: result.doctors,
        pagination: result.pagination,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get doctor list';

      res.status(500).json({
        success: false,
        error: {
          code: 'FETCH_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Set doctor availability
   */
  async setAvailability(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
          },
        });
        return;
      }

      const input: SetAvailabilityInput = req.body;
      const result = await doctorProfileService.setDoctorAvailability(
        req.user.userId,
        input.availability
      );

      res.status(200).json({
        success: true,
        data: result,
        message: 'Availability set successfully',
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to set availability';

      res.status(400).json({
        success: false,
        error: {
          code: 'AVAILABILITY_SET_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Get doctor availability
   */
  async getAvailability(req: Request, res: Response): Promise<void> {
    try {
      const doctorId = req.params.doctorId || req.user?.userId;

      if (!doctorId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_REQUEST',
            message: 'Doctor ID is required',
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
          },
        });
        return;
      }

      const availability = await doctorProfileService.getDoctorAvailability(doctorId);

      res.status(200).json({
        success: true,
        data: availability,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get availability';

      res.status(500).json({
        success: false,
        error: {
          code: 'FETCH_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Update availability status
   */
  async updateAvailabilityStatus(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
          },
        });
        return;
      }

      const { availabilityId } = req.params;
      const input: UpdateAvailabilityStatusInput = req.body;

      const updated = await doctorProfileService.updateAvailabilityStatus(
        req.user.userId,
        availabilityId,
        input.isActive
      );

      res.status(200).json({
        success: true,
        data: updated,
        message: 'Availability status updated successfully',
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to update availability status';

      const statusCode = errorMessage.includes('not found') ? 404 : 400;

      res.status(statusCode).json({
        success: false,
        error: {
          code: 'UPDATE_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }
}
