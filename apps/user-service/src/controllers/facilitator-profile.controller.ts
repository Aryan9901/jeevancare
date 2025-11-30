import { Request, Response } from 'express';
import { FacilitatorProfileService } from '../services/facilitator-profile.service';
import {
  CreateFacilitatorProfileInput,
  UpdateFacilitatorProfileInput,
  FacilitatorFilterInput,
} from '../validators/facilitator-profile.validator';

const facilitatorProfileService = new FacilitatorProfileService();

export class FacilitatorProfileController {
  /**
   * Create facilitator profile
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

      const input: CreateFacilitatorProfileInput = req.body;
      const facilitatorProfile = await facilitatorProfileService.createFacilitatorProfile(
        req.user.userId,
        input
      );

      res.status(201).json({
        success: true,
        data: facilitatorProfile,
        message: 'Facilitator profile created successfully',
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to create facilitator profile';

      const statusCode =
        errorMessage.includes('already exists') || errorMessage.includes('not found')
          ? errorMessage.includes('already exists')
            ? 409
            : 404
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
   * Update facilitator profile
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

      const input: UpdateFacilitatorProfileInput = req.body;
      const updatedProfile = await facilitatorProfileService.updateFacilitatorProfile(
        req.user.userId,
        input
      );

      res.status(200).json({
        success: true,
        data: updatedProfile,
        message: 'Facilitator profile updated successfully',
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to update facilitator profile';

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
   * Get facilitator profile
   */
  async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.params.facilitatorId || req.user?.userId;

      if (!userId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_REQUEST',
            message: 'Facilitator ID is required',
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
          },
        });
        return;
      }

      const facilitatorProfile = await facilitatorProfileService.getFacilitatorProfile(userId);

      res.status(200).json({
        success: true,
        data: facilitatorProfile,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to get facilitator profile';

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
   * Get list of facilitators with filters
   */
  async getFacilitatorList(req: Request, res: Response): Promise<void> {
    try {
      const filters: FacilitatorFilterInput = req.query;
      const result = await facilitatorProfileService.getFacilitatorList(filters);

      res.status(200).json({
        success: true,
        data: result.facilitators,
        pagination: result.pagination,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to get facilitator list';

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
   * Get facilitators by nodal center
   */
  async getFacilitatorsByNodalCenter(req: Request, res: Response): Promise<void> {
    try {
      const { nodalCenterId } = req.params;

      if (!nodalCenterId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_REQUEST',
            message: 'Nodal center ID is required',
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
          },
        });
        return;
      }

      const facilitators =
        await facilitatorProfileService.getFacilitatorsByNodalCenter(nodalCenterId);

      res.status(200).json({
        success: true,
        data: facilitators,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to get facilitators by nodal center';

      const statusCode = errorMessage.includes('not found') ? 404 : 500;

      res.status(statusCode).json({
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
}
