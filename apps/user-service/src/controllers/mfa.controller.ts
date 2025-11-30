import { Request, Response } from 'express';
import { MFAService } from '../services/mfa.service';
import { VerifyMFATokenInput, DisableMFAInput } from '../validators/mfa.validator';

const mfaService = new MFAService();

export class MFAController {
  /**
   * Setup MFA for user - generates secret and QR code
   */
  async setupMFA(req: Request, res: Response): Promise<void> {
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

      const result = await mfaService.setupMFA(req.user.userId);

      res.status(200).json({
        success: true,
        data: result,
        message:
          'MFA setup initiated. Please scan the QR code with your authenticator app and verify with a token.',
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'MFA setup failed';

      res.status(400).json({
        success: false,
        error: {
          code: 'MFA_SETUP_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Verify MFA token and enable MFA
   */
  async verifyAndEnableMFA(req: Request, res: Response): Promise<void> {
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

      const input: VerifyMFATokenInput = req.body;
      await mfaService.verifyAndEnableMFA(req.user.userId, input.token);

      res.status(200).json({
        success: true,
        message: 'MFA enabled successfully',
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'MFA verification failed';

      res.status(400).json({
        success: false,
        error: {
          code: 'MFA_VERIFICATION_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Disable MFA for user
   */
  async disableMFA(req: Request, res: Response): Promise<void> {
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

      const input: DisableMFAInput = req.body;
      await mfaService.disableMFA(req.user.userId, input.token);

      res.status(200).json({
        success: true,
        message: 'MFA disabled successfully',
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'MFA disable failed';

      res.status(400).json({
        success: false,
        error: {
          code: 'MFA_DISABLE_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }

  /**
   * Get MFA status for current user
   */
  async getMFAStatus(req: Request, res: Response): Promise<void> {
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

      const isRequired = await mfaService.isMFARequired(req.user.userId);

      res.status(200).json({
        success: true,
        data: {
          mfaEnabled: isRequired,
        },
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get MFA status';

      res.status(500).json({
        success: false,
        error: {
          code: 'MFA_STATUS_FAILED',
          message: errorMessage,
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown',
        },
      });
    }
  }
}
