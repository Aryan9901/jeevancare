import { SymptomModelTrainer } from '../model-trainer';
import { trainingDataset } from '../training-data';
import * as fs from 'fs';
import * as path from 'path';

describe('SymptomModelTrainer', () => {
  let trainer: SymptomModelTrainer;
  const testModelPath = path.join(__dirname, '../../../test-models/test-v1');

  beforeAll(() => {
    // Create test models directory
    if (!fs.existsSync(testModelPath)) {
      fs.mkdirSync(testModelPath, { recursive: true });
    }
  });

  beforeEach(() => {
    trainer = new SymptomModelTrainer();
  });

  afterAll(() => {
    // Clean up test models
    if (fs.existsSync(testModelPath)) {
      fs.rmSync(testModelPath, { recursive: true, force: true });
    }
  });

  describe('Training', () => {
    it('should train the model successfully', async () => {
      const history = await trainer.train(10); // Use fewer epochs for testing

      expect(history).toBeDefined();
      expect(history.history).toBeDefined();
      expect(history.history.loss).toBeDefined();
      expect(history.history.acc).toBeDefined();
    }, 60000); // Increase timeout for training

    it('should improve accuracy over epochs', async () => {
      const history = await trainer.train(20);

      const losses = history.history.loss as number[];
      const firstLoss = losses[0];
      const lastLoss = losses[losses.length - 1];

      // Loss should decrease
      expect(lastLoss).toBeLessThan(firstLoss);
    }, 60000);
  });

  describe('Model Evaluation', () => {
    it('should evaluate model accuracy', async () => {
      await trainer.train(10);
      const accuracy = await trainer.evaluate();

      expect(accuracy).toBeGreaterThan(0);
      expect(accuracy).toBeLessThanOrEqual(1);
    }, 60000);

    it('should achieve reasonable accuracy on training data', async () => {
      await trainer.train(50);
      const accuracy = await trainer.evaluate();

      // Should achieve at least 70% accuracy on training data
      expect(accuracy).toBeGreaterThan(0.7);
    }, 120000);
  });

  describe('Model Saving', () => {
    it('should save model and metadata', async () => {
      await trainer.train(10);
      await trainer.saveModel(testModelPath, 'test-v1');

      // Check if model files exist
      expect(fs.existsSync(path.join(testModelPath, 'model.json'))).toBe(true);
      expect(fs.existsSync(path.join(testModelPath, 'metadata.json'))).toBe(true);

      // Check metadata content
      const metadata = JSON.parse(
        fs.readFileSync(path.join(testModelPath, 'metadata.json'), 'utf-8')
      );
      expect(metadata.version).toBe('test-v1');
      expect(metadata.symptomVocabulary).toBeDefined();
      expect(metadata.specialistLabels).toBeDefined();
      expect(metadata.trainedAt).toBeDefined();
    }, 60000);

    it('should throw error when saving untrained model', async () => {
      await expect(trainer.saveModel(testModelPath, 'test-v1')).rejects.toThrow(
        'Model not trained yet'
      );
    });
  });

  describe('Model Summary', () => {
    it('should display model summary', async () => {
      await trainer.train(5);

      // Should not throw
      expect(() => trainer.getModelSummary()).not.toThrow();
    }, 60000);

    it('should throw error for untrained model', () => {
      expect(() => trainer.getModelSummary()).toThrow('Model not trained yet');
    });
  });

  describe('Training Data Validation', () => {
    it('should have valid training dataset', () => {
      expect(trainingDataset).toBeDefined();
      expect(trainingDataset.length).toBeGreaterThan(0);

      // Check each example has required fields
      trainingDataset.forEach((example) => {
        expect(example.symptoms).toBeDefined();
        expect(Array.isArray(example.symptoms)).toBe(true);
        expect(example.symptoms.length).toBeGreaterThan(0);
        expect(example.specialist).toBeDefined();
        expect(example.severity).toBeDefined();
        expect(['mild', 'moderate', 'severe']).toContain(example.severity);
        expect(typeof example.isEmergency).toBe('boolean');
      });
    });

    it('should have diverse specialist coverage', () => {
      const specialists = new Set(trainingDataset.map((ex) => ex.specialist));

      // Should have at least 10 different specialists
      expect(specialists.size).toBeGreaterThanOrEqual(10);
    });

    it('should have balanced emergency and non-emergency cases', () => {
      const emergencyCases = trainingDataset.filter((ex) => ex.isEmergency).length;
      const nonEmergencyCases = trainingDataset.filter((ex) => !ex.isEmergency).length;

      // Should have both types
      expect(emergencyCases).toBeGreaterThan(0);
      expect(nonEmergencyCases).toBeGreaterThan(0);

      // Non-emergency should be more common (realistic distribution)
      expect(nonEmergencyCases).toBeGreaterThan(emergencyCases);
    });
  });
});
