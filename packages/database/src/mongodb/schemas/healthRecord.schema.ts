import { Schema, model, Document } from 'mongoose';

export interface IDocument {
  fileId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  s3Url: string;
  uploadedAt: Date;
}

export interface IAccessLog {
  accessedBy: string;
  accessedAt: Date;
  action: string;
}

export interface IHealthRecord extends Document {
  patientId: string;
  recordType: 'consultation' | 'lab_report' | 'prescription' | 'imaging' | 'other';
  date: Date;
  title: string;
  description?: string;
  documents: IDocument[];
  metadata: {
    doctorId?: string;
    consultationId?: string;
    tags: string[];
  };
  accessLog: IAccessLog[];
  createdAt: Date;
  updatedAt: Date;
}

const DocumentSchema = new Schema<IDocument>({
  fileId: { type: String, required: true },
  fileName: { type: String, required: true },
  fileType: { type: String, required: true },
  fileSize: { type: Number, required: true },
  s3Url: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now }
});

const AccessLogSchema = new Schema<IAccessLog>({
  accessedBy: { type: String, required: true },
  accessedAt: { type: Date, default: Date.now },
  action: { type: String, required: true }
});

const HealthRecordSchema = new Schema<IHealthRecord>(
  {
    patientId: { type: String, required: true, index: true },
    recordType: {
      type: String,
      required: true,
      enum: ['consultation', 'lab_report', 'prescription', 'imaging', 'other']
    },
    date: { type: Date, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String },
    documents: [DocumentSchema],
    metadata: {
      doctorId: { type: String },
      consultationId: { type: String },
      tags: [{ type: String }]
    },
    accessLog: [AccessLogSchema]
  },
  {
    timestamps: true,
    collection: 'health_records'
  }
);

// Indexes for efficient querying
HealthRecordSchema.index({ patientId: 1, date: -1 });
HealthRecordSchema.index({ 'metadata.consultationId': 1 });
HealthRecordSchema.index({ 'metadata.tags': 1 });

export const HealthRecord = model<IHealthRecord>('HealthRecord', HealthRecordSchema);
