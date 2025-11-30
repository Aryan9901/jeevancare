import * as tf from '@tensorflow/tfjs';
import { trainingDataset, getUniqueSymptoms, getUniqueSpecialists } from './training-data';
import { nodeFileHandler } from './node-file-handler';

export interface ModelMetadata {
  version: string;
  symptomVocabulary: string[];
  specialistLabels: string[];
  trainedAt: string;
  accuracy?: number;
}

export class SymptomModelTrainer {
  private symptomVocabulary: string[];
  private specialistLabels: string[];
  private model: tf.LayersModel | null = null;

  constructor() {
    this.symptomVocabulary = getUniqueSymptoms();
    this.specialistLabels = getUniqueSpecialists();
  }

  /**
   * Convert symptoms to feature vector (bag of words)
   */
  private symptomsToVector(symptoms: string[]): number[] {
    const vector = new Array(this.symptomVocabulary.length).fill(0);
    symptoms.forEach((symptom) => {
      const index = this.symptomVocabulary.indexOf(symptom.toLowerCase());
      if (index !== -1) {
        vector[index] = 1;
      }
    });
    return vector;
  }

  /**
   * Convert specialist to one-hot encoded vector
   */
  private specialistToVector(specialist: string): number[] {
    const vector = new Array(this.specialistLabels.length).fill(0);
    const index = this.specialistLabels.indexOf(specialist);
    if (index !== -1) {
      vector[index] = 1;
    }
    return vector;
  }

  /**
   * Prepare training data
   */
  private prepareTrainingData(): { inputs: number[][]; outputs: number[][] } {
    const inputs: number[][] = [];
    const outputs: number[][] = [];

    trainingDataset.forEach((example) => {
      inputs.push(this.symptomsToVector(example.symptoms));
      outputs.push(this.specialistToVector(example.specialist));
    });

    return { inputs, outputs };
  }

  /**
   * Build the neural network model
   */
  private buildModel(): tf.LayersModel {
    const model = tf.sequential();

    // Input layer
    model.add(
      tf.layers.dense({
        inputShape: [this.symptomVocabulary.length],
        units: 128,
        activation: 'relu',
        kernelInitializer: 'heNormal',
      })
    );

    // Dropout for regularization
    model.add(tf.layers.dropout({ rate: 0.3 }));

    // Hidden layer
    model.add(
      tf.layers.dense({
        units: 64,
        activation: 'relu',
        kernelInitializer: 'heNormal',
      })
    );

    // Dropout for regularization
    model.add(tf.layers.dropout({ rate: 0.2 }));

    // Output layer
    model.add(
      tf.layers.dense({
        units: this.specialistLabels.length,
        activation: 'softmax',
      })
    );

    // Compile the model
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy'],
    });

    return model;
  }

  /**
   * Train the model
   */
  async train(epochs: number = 100): Promise<tf.History> {
    console.log('Preparing training data...');
    const { inputs, outputs } = this.prepareTrainingData();

    console.log(`Training with ${inputs.length} examples`);
    console.log(`Symptom vocabulary size: ${this.symptomVocabulary.length}`);
    console.log(`Number of specialists: ${this.specialistLabels.length}`);

    // Convert to tensors
    const xs = tf.tensor2d(inputs);
    const ys = tf.tensor2d(outputs);

    console.log('Building model...');
    this.model = this.buildModel();

    console.log('Training model...');
    const history = await this.model.fit(xs, ys, {
      epochs,
      batchSize: 8,
      validationSplit: 0.2,
      shuffle: true,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          if (logs && epoch % 10 === 0) {
            console.log(
              `Epoch ${epoch}: loss = ${logs.loss.toFixed(4)}, accuracy = ${logs.acc.toFixed(4)}`
            );
          }
        },
      },
    });

    // Clean up tensors
    xs.dispose();
    ys.dispose();

    console.log('Training complete!');
    return history;
  }

  /**
   * Save the trained model
   */
  async saveModel(modelPath: string, version: string): Promise<void> {
    if (!this.model) {
      throw new Error('Model not trained yet');
    }

    console.log(`Saving model to ${modelPath}...`);
    await this.model.save(nodeFileHandler(modelPath));

    // Save metadata
    const metadata: ModelMetadata = {
      version,
      symptomVocabulary: this.symptomVocabulary,
      specialistLabels: this.specialistLabels,
      trainedAt: new Date().toISOString(),
    };

    const fs = require('fs');
    const path = require('path');
    fs.writeFileSync(path.join(modelPath, 'metadata.json'), JSON.stringify(metadata, null, 2));

    console.log('Model saved successfully!');
  }

  /**
   * Evaluate model on test data
   */
  async evaluate(): Promise<number> {
    if (!this.model) {
      throw new Error('Model not trained yet');
    }

    const { inputs, outputs } = this.prepareTrainingData();
    const xs = tf.tensor2d(inputs);
    const ys = tf.tensor2d(outputs);

    const result = this.model.evaluate(xs, ys) as tf.Scalar[];
    const accuracy = await result[1].data();

    xs.dispose();
    ys.dispose();
    result.forEach((tensor) => tensor.dispose());

    return accuracy[0];
  }

  /**
   * Get model summary
   */
  getModelSummary(): void {
    if (!this.model) {
      throw new Error('Model not trained yet');
    }
    this.model.summary();
  }
}
