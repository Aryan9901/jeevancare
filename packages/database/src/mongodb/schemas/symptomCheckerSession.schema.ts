import { Schema, model, Document } from 'mongoose';

export interface IMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ISymptomCheckerSession extends Document {
  sessionId: string;
  patientId: string;
  facilitatorId?: string;
  conversationHistory: IMessage[];
  collectedSymptoms: string[];
  recommendedSpecialist?: string;
  severity?: 'low' | 'moderate' | 'high' | 'emergency';
  isEmergency: boolean;
  isCompleted: boolean;
  summary?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>({
  role: { type: String, required: true, enum: ['user', 'assistant'] },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const SymptomCheckerSessionSchema = new Schema<ISymptomCheckerSession>(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    patientId: { type: String, required: true, index: true },
    facilitatorId: { type: String },
    conversationHistory: [MessageSchema],
    collectedSymptoms: [{ type: String }],
    recommendedSpecialist: { type: String },
    severity: { type: String, enum: ['low', 'moderate', 'high', 'emergency'] },
    isEmergency: { type: Boolean, default: false },
    isCompleted: { type: Boolean, default: false },
    summary: { type: String }
  },
  {
    timestamps: true,
    collection: 'symptom_checker_sessions'
  }
);

// TTL index to auto-delete sessions after 30 days
SymptomCheckerSessionSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });

export const SymptomCheckerSession = model<ISymptomCheckerSession>(
  'SymptomCheckerSession',
  SymptomCheckerSessionSchema
);
