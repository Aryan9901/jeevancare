import { Request, Response } from 'express';
import { UserService } from '../services/user.service';
import { PasswordResetService } from '../services/password-reset.service';
import { comparePassword } from '../utils/password.util';
import {
  UpdateProfileInput,
  ChangePasswordInput,
  ForgotPasswordInput,
  VerifyResetCodeInput,
  ResetPasswordInput,
  ResendVerificationCodeInput,
} from '../validators/user.validator';
import { getPrismaClient } from '@aarogya/database';

const userService = new UserService();
const passwordResetService = new PasswordResetService();
const prisma = getPrismaClient();

export class UserController {
  /**
   * Get user profile
   */
  async getProfile(req: Request, res: Response): Promise<void> {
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

      const profile = await userService.getProfile(req.user.userId);

      res.status(200).json({
        success: true,
        data: profile,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get profile';

      res.status(404).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Update user profile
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

      const input: UpdateProfileInput = req.body;
      const updatedProfile = await userService.updateProfile(req.user.userId, input);

      res.status(200).json({
        success: true,
        data: updatedProfile,
        message: 'Profile updated successfully',
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update profile';

      res.status(400).json({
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

  /**
   * Change password
   */
  async changePassword(req: Request, res: Response): Promise<void> {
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

      const input: ChangePasswordInput = req.body;

      // Verify current password
      const user = await prisma.user.findUnique({
        where: { id: req.user.userId },
      });

      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found',
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
          },
        });
        return;
      }

      const isCurrentPasswordValid = await comparePassword(
        input.currentPassword,
        user.passwordHash
      );

      if (!isCurrentPasswordValid) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_PASSWORD',
            message: 'Current password is incorrect',
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] || 'unknown',
          },
        });
        return;
      }

      await userService.changePassword(req.user.userId, input);

      res.status(200).json({
        success: true,
        message: 'Password changed successfully',
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to change password';

      res.status(500).json({
        success: false,
        error: {
          code: 'PASSWORD_CHANGE_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Initiate password reset
   */
  async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const input: ForgotPasswordInput = req.body;
      const result = await passwordResetService.initiatePasswordReset(input.email);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to initiate password reset';

      res.status(400).json({
        success: false,
        error: {
          code: 'PASSWORD_RESET_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Verify reset code
   */
  async verifyResetCode(req: Request, res: Response): Promise<void> {
    try {
      const input: VerifyResetCodeInput = req.body;
      const result = await passwordResetService.verifyResetCode(
        input.resetToken,
        input.verificationCode
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Verification failed';

      res.status(400).json({
        success: false,
        error: {
          code: 'VERIFICATION_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Reset password
   */
  async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const input: ResetPasswordInput = req.body;
      const result = await passwordResetService.resetPassword(input.resetToken, input.newPassword);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Password reset failed';

      res.status(400).json({
        success: false,
        error: {
          code: 'PASSWORD_RESET_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Resend verification code
   */
  async resendVerificationCode(req: Request, res: Response): Promise<void> {
    try {
      const input: ResendVerificationCodeInput = req.body;
      const result = await passwordResetService.resendVerificationCode(input.resetToken);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to resend code';

      res.status(400).json({
        success: false,
        error: {
          code: 'RESEND_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }
}
