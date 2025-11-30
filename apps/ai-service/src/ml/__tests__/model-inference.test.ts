import { ModelInferenceService } from '../model-inference.service';
import { SymptomModelTrainer } from '../model-trainer';
import * as fs from 'fs';
import * as path from 'path';

describe('ModelInferenceService', () => {
  let inferenceService: ModelInferenceService;
  const testModelPath = path.join(__dirname, '../../../test-models/inference-test');
  const testModelPath2 = path.join(__dirname, '../../../test-models/inference-test-v2');

  beforeAll(async () => {
    // Create and train a test model
    if (!fs.existsSync(testModelPath)) {
      fs.mkdirSync(testModelPath, { recursive: true });
    }
    if (!fs.existsSync(testModelPath2)) {
      fs.mkdirSync(testModelPath2, { recursive: true });
    }

    const trainer = new SymptomModelTrainer();
    await trainer.train(30);
    await trainer.saveModel(testModelPath, 'v1.0.0');

    // Train a second model for A/B testing
    const trainer2 = new SymptomModelTrainer();
    await trainer2.train(30);
    await trainer2.saveModel(testModelPath2, 'v2.0.0');
  }, 120000);

  beforeEach(() => {
    inferenceService = new ModelInferenceService();
  });

  afterAll(() => {
    // Clean up test models
    if (fs.existsSync(testModelPath)) {
      fs.rmSync(testModelPath, { recursive: true, force: true });
    }
    if (fs.existsSync(testModelPath2)) {
      fs.rmSync(testModelPath2, { recursive: true, force: true });
    }
  });

  describe('Model Loading', () => {
    it('should load a model successfully', async () => {
      await inferenceService.loadModel(testModelPath, 'v1.0.0');

      const models = inferenceService.getModelInfo();
      expect(models).toHaveLength(1);
      expect(models[0].version).toBe('v1.0.0');
    });

    it('should load multiple model versions', async () => {
      await inferenceService.loadModel(testModelPath, 'v1.0.0');
      await inferenceService.loadModel(testModelPath2, 'v2.0.0');

      const models = inferenceService.getModelInfo();
      expect(models).toHaveLength(2);
    });

    it('should throw error for invalid model path', async () => {
      await expect(inferenceService.loadModel('/invalid/path', 'invalid')).rejects.toThrow();
    });
  });

  describe('Model Prediction', () => {
    beforeEach(async () => {
      await inferenceService.loadModel(testModelPath, 'v1.0.0');
      inferenceService.setActiveVersions([{ version: 'v1.0.0', trafficPercentage: 100 }]);
    });

    it('should predict specialist for cardiac symptoms', async () => {
      const symptoms = ['chest pain', 'shortness of breath'];
      const result = await inferenceService.predict(symptoms);

      expect(result.specialist).toBeDefined();
      expect(result.confidence).toBeGreaterThan(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
      expect(result.allPredictions).toBeDefined();
      expect(result.allPredictions.length).toBeGreaterThan(0);
    });

    it('should predict specialist for dermatology symptoms', async () => {
      const symptoms = ['skin rash', 'itching'];
      const result = await inferenceService.predict(symptoms);

      expect(result.specialist).toBeDefined();
      expect(result.confidence).toBeGreaterThan(0);
    });

    it('should predict specialist for neurological symptoms', async () => {
      const symptoms = ['severe headache', 'numbness'];
      const result = await inferenceService.predict(symptoms);

      expect(result.specialist).toBeDefined();
      expect(result.confidence).toBeGreaterThan(0);
    });

    it('should return top 5 alternative predictions', async () => {
      const symptoms = ['fever', 'cough'];
      const result = await inferenceService.predict(symptoms);

      expect(result.allPredictions.length).toBeLessThanOrEqual(5);

      // Predictions should be sorted by confidence
      for (let i = 0; i < result.allPredictions.length - 1; i++) {
        expect(result.allPredictions[i].confidence).toBeGreaterThanOrEqual(
          result.allPredictions[i + 1].confidence
        );
      }
    });

    it('should handle empty symptoms gracefully', async () => {
      const symptoms: string[] = [];
      const result = await inferenceService.predict(symptoms);

      expect(result.specialist).toBeDefined();
      expect(result.confidence).toBeGreaterThan(0);
    });

    it('should handle unknown symptoms', async () => {
      const symptoms = ['unknown symptom xyz'];
      const result = await inferenceService.predict(symptoms);

      expect(result.specialist).toBeDefined();
      expect(result.confidence).toBeGreaterThan(0);
    });
  });

  describe('Model Versioning', () => {
    beforeEach(async () => {
      await inferenceService.loadModel(testModelPath, 'v1.0.0');
    });

    it('should set active version', () => {
      inferenceService.setActiveVersions([{ version: 'v1.0.0', trafficPercentage: 100 }]);

      const activeVersions = inferenceService.getActiveVersions();
      expect(activeVersions).toContain('v1.0.0');
    });

    it('should throw error if traffic percentages do not sum to 100', async () => {
      await inferenceService.loadModel(testModelPath2, 'v2.0.0');

      expect(() => {
        inferenceService.setActiveVersions([
          { version: 'v1.0.0', trafficPercentage: 50 },
          { version: 'v2.0.0', trafficPercentage: 40 },
        ]);
      }).toThrow('Traffic percentages must sum to 100');
    });

    it('should throw error for non-existent version', () => {
      expect(() => {
        inferenceService.setActiveVersions([{ version: 'non-existent', trafficPercentage: 100 }]);
      }).toThrow('Model version non-existent not loaded');
    });

    it('should unload a model version', async () => {
      inferenceService.setActiveVersions([{ version: 'v1.0.0', trafficPercentage: 100 }]);
      inferenceService.unloadModel('v1.0.0');

      const models = inferenceService.getModelInfo();
      expect(models).toHaveLength(0);
    });
  });

  describe('A/B Testing', () => {
    beforeEach(async () => {
      await inferenceService.loadModel(testModelPath, 'v1.0.0');
      await inferenceService.loadModel(testModelPath2, 'v2.0.0');
    });

    it('should support multiple active versions with traffic split', () => {
      inferenceService.setActiveVersions([
        { version: 'v1.0.0', trafficPercentage: 70 },
        { version: 'v2.0.0', trafficPercentage: 30 },
      ]);

      const activeVersions = inferenceService.getActiveVersions();
      expect(activeVersions).toHaveLength(2);
      expect(activeVersions).toContain('v1.0.0');
      expect(activeVersions).toContain('v2.0.0');
    });

    it('should make predictions with A/B testing enabled', async () => {
      inferenceService.setActiveVersions([
        { version: 'v1.0.0', trafficPercentage: 50 },
        { version: 'v2.0.0', trafficPercentage: 50 },
      ]);

      const symptoms = ['chest pain', 'shortness of breath'];

      // Make multiple predictions to test distribution
      const predictions = await Promise.all([
        inferenceService.predict(symptoms),
        inferenceService.predict(symptoms),
        inferenceService.predict(symptoms),
      ]);

      // All predictions should succeed
      predictions.forEach((result) => {
        expect(result.specialist).toBeDefined();
        expect(result.confidence).toBeGreaterThan(0);
      });
    });

    it('should allow specifying model version explicitly', async () => {
      inferenceService.setActiveVersions([{ version: 'v1.0.0', trafficPercentage: 100 }]);

      const symptoms = ['fever', 'cough'];
      const result = await inferenceService.predict(symptoms, 'v1.0.0');

      expect(result.specialist).toBeDefined();
    });
  });

  describe('Model Information', () => {
    it('should return model information', async () => {
      await inferenceService.loadModel(testModelPath, 'v1.0.0');

      const models = inferenceService.getModelInfo();
      expect(models).toHaveLength(1);
      expect(models[0]).toHaveProperty('version');
      expect(models[0]).toHaveProperty('isActive');
      expect(models[0]).toHaveProperty('trafficPercentage');
      expect(models[0]).toHaveProperty('trainedAt');
    });

    it('should show correct active status', async () => {
      await inferenceService.loadModel(testModelPath, 'v1.0.0');
      inferenceService.setActiveVersions([{ version: 'v1.0.0', trafficPercentage: 100 }]);

      const models = inferenceService.getModelInfo();
      expect(models[0].isActive).toBe(true);
      expect(models[0].trafficPercentage).toBe(100);
    });
  });
});
