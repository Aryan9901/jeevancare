import { Schema, model, Document } from 'mongoose';

export interface ISymptomSummary {
  symptoms: string[];
  duration: string;
  severity: string;
  aiAnalysis: string;
}

export interface IClinicalNotes {
  subjective?: string;
  objective?: string;
  assessment?: string;
  plan?: string;
}

export interface IAISuggestion {
  type: string;
  suggestion: string;
  confidence: number;
  references: string[];
}

export interface IConsultationDetail extends Document {
  consultationId: string;
  patientId: string;
  doctorId: string;
  symptomSummary?: ISymptomSummary;
  clinicalNotes?: IClinicalNotes;
  aiSuggestions: IAISuggestion[];
  transcript?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SymptomSummarySchema = new Schema<ISymptomSummary>({
  symptoms: [{ type: String }],
  duration: { type: String },
  severity: { type: String },
  aiAnalysis: { type: String }
});

const ClinicalNotesSchema = new Schema<IClinicalNotes>({
  subjective: { type: String },
  objective: { type: String },
  assessment: { type: String },
  plan: { type: String }
});

const AISuggestionSchema = new Schema<IAISuggestion>({
  type: { type: String, required: true },
  suggestion: { type: String, required: true },
  confidence: { type: Number, required: true, min: 0, max: 1 },
  references: [{ type: String }]
});

const ConsultationDetailSchema = new Schema<IConsultationDetail>(
  {
    consultationId: { type: String, required: true, unique: true, index: true },
    patientId: { type: String, required: true, index: true },
    doctorId: { type: String, required: true, index: true },
    symptomSummary: SymptomSummarySchema,
    clinicalNotes: ClinicalNotesSchema,
    aiSuggestions: [AISuggestionSchema],
    transcript: { type: String }
  },
  {
    timestamps: true,
    collection: 'consultation_details'
  }
);

export const ConsultationDetail = model<IConsultationDetail>(
  'ConsultationDetail',
  ConsultationDetailSchema
);
