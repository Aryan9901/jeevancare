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

export interface SymptomCheckerSession {
  sessionId: string;
  patientId: string;
  patientContext: PatientContext;
  conversationHistory: Message[];
  symptoms: string[];
  severity?: 'mild' | 'moderate' | 'severe';
  isEmergency: boolean;
  recommendedSpecialist?: string;
  preliminaryAssessment?: string;
  symptomSummary?: string;
  createdAt: Date;
  updatedAt: Date;
  status: 'active' | 'completed' | 'abandoned';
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

export interface GeminiResponse {
  question: string;
  extractedSymptoms?: string[];
  isComplete?: boolean;
}

export interface StartSessionRequest {
  patientId: string;
  patientContext: PatientContext;
}

export interface RespondRequest {
  sessionId: string;
  response: string;
}

export interface SessionResponse {
  sessionId: string;
  question?: string;
  isComplete: boolean;
  analysis?: SymptomAnalysis;
  isEmergency: boolean;
}

// Specialist types based on common medical specializations
export const SPECIALIST_TYPES = [
  'General Physician',
  'Cardiologist',
  'Dermatologist',
  'Neurologist',
  'Orthopedic',
  'Pediatrician',
  'Gynecologist',
  'Psychiatrist',
  'ENT Specialist',
  'Ophthalmologist',
  'Gastroenterologist',
  'Pulmonologist',
  'Endocrinologist',
  'Urologist',
  'Nephrologist',
] as const;

export type SpecialistType = (typeof SPECIALIST_TYPES)[number];
