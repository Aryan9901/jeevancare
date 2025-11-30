import { Request, Response } from 'express';
import { MLModelController } from '../ml-model.controller';
import { ModelInferenceService } from '../../ml/model-inference.service';
import { SymptomModelTrainer } from '../../ml/model-trainer';
import * as fs from 'fs';
import * as path from 'path';

describe('MLModelController', () => {
  let controller: MLModelController;
  let modelService: ModelInferenceService;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  const testModelPath = path.join(__dirname, '../../../test-models/controller-test');

  beforeAll(async () => {
    // Create and train a test model
    if (!fs.existsSync(testModelPath)) {
      fs.mkdirSync(testModelPath, { recursive: true });
    }

    const trainer = new SymptomModelTrainer();
    await trainer.train(20);
    await trainer.saveModel(testModelPath, 'v1.0.0');

    // Initialize model service and load model
    modelService = new ModelInferenceService();
    await modelService.loadModel(testModelPath, 'v1.0.0');
    modelService.setActiveVersions([{ version: 'v1.0.0', trafficPercentage: 100 }]);
  }, 120000);

  beforeEach(() => {
    controller = new MLModelController(modelService);

    mockRequest = {
      body: {},
      params: {},
      query: {},
    };

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  afterAll(() => {
    // Clean up test models
    if (fs.existsSync(testModelPath)) {
      fs.rmSync(testModelPath, { recursive: true, force: true });
    }
  });

  describe('predict', () => {
    it('should predict specialist successfully', async () => {
      mockRequest.body = {
        symptoms: ['chest pain', 'shortness of breath'],
      };

      await controller.predict(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            specialist: expect.any(String),
            confidence: expect.any(Number),
            alternativeSpecialists: expect.any(Array),
          }),
        })
      );
    });

    it('should return 400 for missing symptoms', async () => {
      mockRequest.body = {};

      await controller.predict(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.objectContaining({
            code: 'INVALID_INPUT',
          }),
        })
      );
    });

    it('should return 400 for empty symptoms array', async () => {
      mockRequest.body = {
        symptoms: [],
      };

      await controller.predict(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should return 400 for invalid symptoms type', async () => {
      mockRequest.body = {
        symptoms: 'not an array',
      };

      await controller.predict(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should support specifying model version', async () => {
      mockRequest.body = {
        symptoms: ['fever', 'cough'],
        modelVersion: 'v1.0.0',
      };

      await controller.predict(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            modelVersion: 'v1.0.0',
          }),
        })
      );
    });
  });

  describe('getModels', () => {
    it('should return model information', async () => {
      await controller.getModels(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            models: expect.any(Array),
            activeVersions: expect.any(Array),
          }),
        })
      );
    });

    it('should include model details', async () => {
      await controller.getModels(mockRequest as Request, mockResponse as Response);

      const call = (mockResponse.json as jest.Mock).mock.calls[0][0];
      expect(call.data.models.length).toBeGreaterThan(0);
      expect(call.data.models[0]).toHaveProperty('version');
      expect(call.data.models[0]).toHaveProperty('isActive');
      expect(call.data.models[0]).toHaveProperty('trafficPercentage');
    });
  });

  describe('setActiveVersions', () => {
    it('should set active versions successfully', async () => {
      mockRequest.body = {
        versions: [{ version: 'v1.0.0', trafficPercentage: 100 }],
      };

      await controller.setActiveVersions(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            message: expect.any(String),
            activeVersions: expect.arrayContaining(['v1.0.0']),
          }),
        })
      );
    });

    it('should return 400 for missing versions', async () => {
      mockRequest.body = {};

      await controller.setActiveVersions(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.objectContaining({
            code: 'INVALID_INPUT',
          }),
        })
      );
    });

    it('should return 400 for invalid version config', async () => {
      mockRequest.body = {
        versions: [{ version: 'v1.0.0' }], // Missing trafficPercentage
      };

      await controller.setActiveVersions(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should return 400 for invalid traffic percentages', async () => {
      mockRequest.body = {
        versions: [{ version: 'v1.0.0', trafficPercentage: 50 }], // Doesn't sum to 100
      };

      await controller.setActiveVersions(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });
  });
});
