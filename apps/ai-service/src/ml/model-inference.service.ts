import * as tf from '@tensorflow/tfjs';
import * as fs from 'fs';
import * as path from 'path';
import { ModelMetadata } from './model-trainer';
import { nodeFileHandler } from './node-file-handler';

export interface PredictionResult {
  specialist: string;
  confidence: number;
  allPredictions: Array<{ specialist: string; confidence: number }>;
}

export interface ModelVersion {
  version: string;
  path: string;
  metadata: ModelMetadata;
  isActive: boolean;
  trafficPercentage: number;
}

export class ModelInferenceService {
  private models: Map<string, tf.LayersModel> = new Map();
  private modelVersions: Map<string, ModelVersion> = new Map();
  private activeVersions: string[] = [];

  /**
   * Load a model version
   */
  async loadModel(modelPath: string, version: string): Promise<void> {
    try {
      console.log(`Loading model version ${version} from ${modelPath}...`);

      // Load the model
      const model = await tf.loadLayersModel(nodeFileHandler(modelPath));

      // Load metadata
      const metadataPath = path.join(modelPath, 'metadata.json');
      const metadata: ModelMetadata = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'));

      // Store the model
      this.models.set(version, model);

      // Store version info
      this.modelVersions.set(version, {
        version,
        path: modelPath,
        metadata,
        isActive: false,
        trafficPercentage: 0,
      });

      console.log(`Model version ${version} loaded successfully`);
    } catch (error) {
      console.error(`Failed to load model version ${version}:`, error);
      throw error;
    }
  }

  /**
   * Set active model version(s) with traffic distribution for A/B testing
   */
  setActiveVersions(versionConfig: Array<{ version: string; trafficPercentage: number }>): void {
    // Validate traffic percentages sum to 100
    const totalTraffic = versionConfig.reduce((sum, config) => sum + config.trafficPercentage, 0);
    if (Math.abs(totalTraffic - 100) > 0.01) {
      throw new Error('Traffic percentages must sum to 100');
    }

    // Reset all versions
    this.modelVersions.forEach((versionInfo) => {
      versionInfo.isActive = false;
      versionInfo.trafficPercentage = 0;
    });

    // Set active versions
    this.activeVersions = [];
    versionConfig.forEach((config) => {
      const versionInfo = this.modelVersions.get(config.version);
      if (!versionInfo) {
        throw new Error(`Model version ${config.version} not loaded`);
      }
      versionInfo.isActive = true;
      versionInfo.trafficPercentage = config.trafficPercentage;
      this.activeVersions.push(config.version);
    });

    console.log('Active model versions:', this.activeVersions);
  }

  /**
   * Select a model version based on traffic distribution (A/B testing)
   */
  private selectModelVersion(): string {
    if (this.activeVersions.length === 0) {
      throw new Error('No active model versions');
    }

    if (this.activeVersions.length === 1) {
      return this.activeVersions[0];
    }

    // Random selection based on traffic percentage
    const random = Math.random() * 100;
    let cumulative = 0;

    for (const version of this.activeVersions) {
      const versionInfo = this.modelVersions.get(version)!;
      cumulative += versionInfo.trafficPercentage;
      if (random <= cumulative) {
        return version;
      }
    }

    // Fallback to first active version
    return this.activeVersions[0];
  }

  /**
   * Convert symptoms to feature vector
   */
  private symptomsToVector(symptoms: string[], vocabulary: string[]): number[] {
    const vector = new Array(vocabulary.length).fill(0);
    symptoms.forEach((symptom) => {
      const index = vocabulary.indexOf(symptom.toLowerCase());
      if (index !== -1) {
        vector[index] = 1;
      }
    });
    return vector;
  }

  /**
   * Predict specialist for given symptoms
   */
  async predict(symptoms: string[], modelVersion?: string): Promise<PredictionResult> {
    // Select model version
    const version = modelVersion || this.selectModelVersion();
    const model = this.models.get(version);
    const versionInfo = this.modelVersions.get(version);

    if (!model || !versionInfo) {
      throw new Error(`Model version ${version} not found`);
    }

    // Convert symptoms to feature vector
    const featureVector = this.symptomsToVector(symptoms, versionInfo.metadata.symptomVocabulary);

    // Make prediction
    const inputTensor = tf.tensor2d([featureVector]);
    const prediction = model.predict(inputTensor) as tf.Tensor;
    const predictionData = await prediction.data();

    // Clean up tensors
    inputTensor.dispose();
    prediction.dispose();

    // Get all predictions with confidence scores
    const allPredictions = versionInfo.metadata.specialistLabels
      .map((specialist, index) => ({
        specialist,
        confidence: predictionData[index],
      }))
      .sort((a, b) => b.confidence - a.confidence);

    // Get top prediction
    const topPrediction = allPredictions[0];

    return {
      specialist: topPrediction.specialist,
      confidence: topPrediction.confidence,
      allPredictions: allPredictions.slice(0, 5), // Return top 5
    };
  }

  /**
   * Get information about loaded models
   */
  getModelInfo(): Array<{
    version: string;
    isActive: boolean;
    trafficPercentage: number;
    trainedAt: string;
  }> {
    return Array.from(this.modelVersions.values()).map((versionInfo) => ({
      version: versionInfo.version,
      isActive: versionInfo.isActive,
      trafficPercentage: versionInfo.trafficPercentage,
      trainedAt: versionInfo.metadata.trainedAt,
    }));
  }

  /**
   * Unload a model version
   */
  unloadModel(version: string): void {
    const model = this.models.get(version);
    if (model) {
      model.dispose();
      this.models.delete(version);
      this.modelVersions.delete(version);
      this.activeVersions = this.activeVersions.filter((v) => v !== version);
      console.log(`Model version ${version} unloaded`);
    }
  }

  /**
   * Get active model versions
   */
  getActiveVersions(): string[] {
    return [...this.activeVersions];
  }
}
