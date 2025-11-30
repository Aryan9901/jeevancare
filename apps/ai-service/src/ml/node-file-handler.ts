import * as tf from '@tensorflow/tfjs';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Custom IOHandler for saving/loading TensorFlow.js models in Node.js
 */
export class NodeFileHandler implements tf.io.IOHandler {
  private modelPath: string;

  constructor(modelPath: string) {
    this.modelPath = modelPath;
  }

  async save(modelArtifacts: tf.io.ModelArtifacts): Promise<tf.io.SaveResult> {
    // Ensure directory exists
    if (!fs.existsSync(this.modelPath)) {
      fs.mkdirSync(this.modelPath, { recursive: true });
    }

    // Save model topology and weights spec
    const modelJSON = {
      modelTopology: modelArtifacts.modelTopology,
      weightsManifest: [
        {
          paths: ['weights.bin'],
          weights: modelArtifacts.weightSpecs!,
        },
      ],
      format: modelArtifacts.format,
      generatedBy: modelArtifacts.generatedBy,
      convertedBy: modelArtifacts.convertedBy,
    };

    fs.writeFileSync(path.join(this.modelPath, 'model.json'), JSON.stringify(modelJSON, null, 2));

    // Save weights
    const weightData = modelArtifacts.weightData as ArrayBuffer;
    const weightsData = Buffer.from(weightData);
    fs.writeFileSync(path.join(this.modelPath, 'weights.bin'), weightsData);

    return {
      modelArtifactsInfo: {
        dateSaved: new Date(),
        modelTopologyType: 'JSON',
        modelTopologyBytes: JSON.stringify(modelArtifacts.modelTopology).length,
        weightSpecsBytes: JSON.stringify(modelArtifacts.weightSpecs).length,
        weightDataBytes: weightData.byteLength,
      },
    };
  }

  async load(): Promise<tf.io.ModelArtifacts> {
    // Load model.json
    const modelJSONPath = path.join(this.modelPath, 'model.json');
    if (!fs.existsSync(modelJSONPath)) {
      throw new Error(`Model not found at ${this.modelPath}`);
    }

    const modelJSON = JSON.parse(fs.readFileSync(modelJSONPath, 'utf-8'));

    // Load weights
    const weightsPath = path.join(this.modelPath, 'weights.bin');
    const weightsData = fs.readFileSync(weightsPath);

    return {
      modelTopology: modelJSON.modelTopology,
      weightSpecs: modelJSON.weightsManifest[0].weights,
      weightData: weightsData.buffer,
      format: modelJSON.format,
      generatedBy: modelJSON.generatedBy,
      convertedBy: modelJSON.convertedBy,
    };
  }
}

/**
 * Create a NodeFileHandler for the given path
 */
export function nodeFileHandler(modelPath: string): tf.io.IOHandler {
  return new NodeFileHandler(modelPath);
}
