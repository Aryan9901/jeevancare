export interface PatientContext {
  age: number;
  gender: 'male' | 'female' | 'other';
  medicalHistory?: string[];
  currentMedications?: string[];
}

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

export interface SymptomAnalysis {
  symptoms: string[];
  severity: 'mild' | 'moderate' | 'severe';
  isEmergency: boolean;
  recommendedSpecialist: string;
  preliminaryAssessment: string;
  symptomSummary: string;
  confidence: number;
}

export interface SessionResponse {
  sessionId: string;
  question?: string;
  isComplete: boolean;
  analysis?: SymptomAnalysis;
  isEmergency: boolean;
}

export interface StartSessionRequest {
  patientId: string;
  patientContext: PatientContext;
}

export interface RespondRequest {
  sessionId: string;
  response: string;
}

export type QuestionType = 'text' | 'multiple-choice' | 'severity';

export interface QuestionOption {
  value: string;
  label: string;
}
