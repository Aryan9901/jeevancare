#!/usr/bin/env node
/**
 * Script to train and save the symptom analysis ML model
 * Usage: ts-node src/ml/train-model.ts [version] [epochs]
 */

import * as path from 'path';
import * as fs from 'fs';
import { SymptomModelTrainer } from './model-trainer';

async function main() {
  const version = process.argv[2] || 'v1.0.0';
  const epochs = parseInt(process.argv[3] || '100', 10);

  console.log('='.repeat(60));
  console.log('Symptom Analysis Model Training');
  console.log('='.repeat(60));
  console.log(`Version: ${version}`);
  console.log(`Epochs: ${epochs}`);
  console.log('='.repeat(60));

  // Create models directory if it doesn't exist
  const modelsDir = path.join(__dirname, '../../models');
  if (!fs.existsSync(modelsDir)) {
    fs.mkdirSync(modelsDir, { recursive: true });
  }

  const modelPath = path.join(modelsDir, version);
  if (!fs.existsSync(modelPath)) {
    fs.mkdirSync(modelPath, { recursive: true });
  }

  // Initialize trainer
  const trainer = new SymptomModelTrainer();

  // Train the model
  const history = await trainer.train(epochs);

  // Evaluate the model
  console.log('\nEvaluating model...');
  const accuracy = await trainer.evaluate();
  console.log(`Model accuracy: ${(accuracy * 100).toFixed(2)}%`);

  // Display model summary
  console.log('\nModel architecture:');
  trainer.getModelSummary();

  // Save the model
  await trainer.saveModel(modelPath, version);

  console.log('\n' + '='.repeat(60));
  console.log('Training complete!');
  console.log(`Model saved to: ${modelPath}`);
  console.log(`Accuracy: ${(accuracy * 100).toFixed(2)}%`);
  console.log('='.repeat(60));

  process.exit(0);
}

main().catch((error) => {
  console.error('Training failed:', error);
  process.exit(1);
});
