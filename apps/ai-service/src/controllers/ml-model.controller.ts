import { Request, Response } from 'express';
import { ModelInferenceService } from '../ml/model-inference.service';

export class MLModelController {
  private modelService: ModelInferenceService;

  constructor(modelService: ModelInferenceService) {
    this.modelService = modelService;
  }

  /**
   * Predict specialist for given symptoms
   * POST /api/ai/ml/predict
   */
  async predict(req: Request, res: Response): Promise<void> {
    try {
      const { symptoms, modelVersion } = req.body;

      if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Symptoms array is required and must not be empty',
          },
        });
        return;
      }

      const prediction = await this.modelService.predict(symptoms, modelVersion);

      res.json({
        success: true,
        data: {
          specialist: prediction.specialist,
          confidence: prediction.confidence,
          alternativeSpecialists: prediction.allPredictions.slice(1, 4),
          modelVersion: modelVersion || 'auto-selected',
        },
      });
    } catch (error: any) {
      console.error('Prediction error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'PREDICTION_ERROR',
          message: error.message || 'Failed to make prediction',
        },
      });
    }
  }

  /**
   * Get information about loaded models
   * GET /api/ai/ml/models
   */
  async getModels(_req: Request, res: Response): Promise<void> {
    try {
      const models = this.modelService.getModelInfo();

      res.json({
        success: true,
        data: {
          models,
          activeVersions: this.modelService.getActiveVersions(),
        },
      });
    } catch (error: any) {
      console.error('Get models error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'GET_MODELS_ERROR',
          message: error.message || 'Failed to get model information',
        },
      });
    }
  }

  /**
   * Set active model versions with traffic distribution (A/B testing)
   * POST /api/ai/ml/models/active
   */
  async setActiveVersions(req: Request, res: Response): Promise<void> {
    try {
      const { versions } = req.body;

      if (!versions || !Array.isArray(versions)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Versions array is required',
          },
        });
        return;
      }

      // Validate version config
      for (const config of versions) {
        if (!config.version || typeof config.trafficPercentage !== 'number') {
          res.status(400).json({
            success: false,
            error: {
              code: 'INVALID_INPUT',
              message: 'Each version must have version and trafficPercentage',
            },
          });
          return;
        }
      }

      this.modelService.setActiveVersions(versions);

      res.json({
        success: true,
        data: {
          message: 'Active versions updated successfully',
          activeVersions: this.modelService.getActiveVersions(),
        },
      });
    } catch (error: any) {
      console.error('Set active versions error:', error);
      res.status(400).json({
        success: false,
        error: {
          code: 'SET_ACTIVE_VERSIONS_ERROR',
          message: error.message || 'Failed to set active versions',
        },
      });
    }
  }
}
