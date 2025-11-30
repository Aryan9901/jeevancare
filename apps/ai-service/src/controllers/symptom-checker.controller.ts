import { Request, Response } from 'express';
import { SymptomCheckerService } from '../services/symptom-checker.service';
import {
  startSessionSchema,
  respondSchema,
  sessionIdSchema,
} from '../validators/symptom-checker.validator';

export class SymptomCheckerController {
  private symptomCheckerService: SymptomCheckerService;

  constructor() {
    this.symptomCheckerService = new SymptomCheckerService();
  }

  /**
   * Start a new symptom checker session
   * POST /api/ai/symptom-checker/start
   */
  startSession = async (req: Request, res: Response): Promise<void> => {
    try {
      const validatedData = startSessionSchema.parse(req.body);

      const result = await this.symptomCheckerService.startSession(
        validatedData.patientId,
        validatedData.patientContext
      );

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error('Error starting symptom checker session:', error);

      if (error.name === 'ZodError') {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Invalid input data',
            details: error.errors,
          },
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to start symptom checker session',
        },
      });
    }
  };

  /**
   * Process user response
   * POST /api/ai/symptom-checker/respond
   */
  respond = async (req: Request, res: Response): Promise<void> => {
    try {
      const validatedData = respondSchema.parse(req.body);

      const result = await this.symptomCheckerService.processResponse(
        validatedData.sessionId,
        validatedData.response
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error('Error processing symptom checker response:', error);

      if (error.name === 'ZodError') {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Invalid input data',
            details: error.errors,
          },
        });
        return;
      }

      if (error.message === 'Session not found') {
        res.status(404).json({
          success: false,
          error: {
            code: 'SESSION_NOT_FOUND',
            message: 'Symptom checker session not found',
          },
        });
        return;
      }

      if (error.message === 'Session is not active') {
        res.status(400).json({
          success: false,
          error: {
            code: 'SESSION_NOT_ACTIVE',
            message: 'Session is not active',
          },
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to process response',
        },
      });
    }
  };

  /**
   * Get session data
   * GET /api/ai/symptom-checker/:sessionId
   */
  getSession = async (req: Request, res: Response): Promise<void> => {
    try {
      const validatedData = sessionIdSchema.parse({
        sessionId: req.params.sessionId,
      });

      const session = await this.symptomCheckerService.getSession(validatedData.sessionId);

      res.status(200).json({
        success: true,
        data: session,
      });
    } catch (error: any) {
      console.error('Error getting symptom checker session:', error);

      if (error.name === 'ZodError') {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Invalid session ID',
            details: error.errors,
          },
        });
        return;
      }

      if (error.message === 'Session not found') {
        res.status(404).json({
          success: false,
          error: {
            code: 'SESSION_NOT_FOUND',
            message: 'Symptom checker session not found',
          },
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get session',
        },
      });
    }
  };
}
