import { Router } from 'express';
import { MLModelController } from '../controllers/ml-model.controller';
import { ModelInferenceService } from '../ml/model-inference.service';

export function createMLModelRoutes(modelService: ModelInferenceService): Router {
  const router = Router();
  const controller = new MLModelController(modelService);

  // Predict specialist for symptoms
  router.post('/predict', (req, res) => controller.predict(req, res));

  // Get model information
  router.get('/models', (req, res) => controller.getModels(req, res));

  // Set active model versions (A/B testing)
  router.post('/models/active', (req, res) => controller.setActiveVersions(req, res));

  return router;
}
