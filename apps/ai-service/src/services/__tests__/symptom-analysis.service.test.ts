import { SymptomAnalysisService } from '../symptom-analysis.service';

describe('SymptomAnalysisService', () => {
  let service: SymptomAnalysisService;

  beforeEach(() => {
    service = new SymptomAnalysisService();
  });

  describe('detectEmergency', () => {
    it('should detect chest pain as emergency', () => {
      const symptoms = ['chest pain', 'shortness of breath'];
      const conversationText = 'I have severe chest pain';

      const result = service.detectEmergency(symptoms, conversationText);

      expect(result).toBe(true);
    });

    it('should detect difficulty breathing as emergency', () => {
      const symptoms = ['difficulty breathing'];
      const conversationText = 'I cannot breathe properly';

      const result = service.detectEmergency(symptoms, conversationText);

      expect(result).toBe(true);
    });

    it('should not detect non-emergency symptoms', () => {
      const symptoms = ['headache', 'mild fever'];
      const conversationText = 'I have a headache and slight fever';

      const result = service.detectEmergency(symptoms, conversationText);

      expect(result).toBe(false);
    });

    it('should detect emergency keywords in conversation text', () => {
      const symptoms = ['pain'];
      const conversationText = 'I think I am having a heart attack';

      const result = service.detectEmergency(symptoms, conversationText);

      expect(result).toBe(true);
    });

    it('should be case insensitive', () => {
      const symptoms = ['CHEST PAIN'];
      const conversationText = 'SEVERE BLEEDING';

      const result = service.detectEmergency(symptoms, conversationText);

      expect(result).toBe(true);
    });
  });

  describe('recommendSpecialist', () => {
    it('should recommend Cardiologist for heart-related symptoms', () => {
      const symptoms = ['chest pain', 'palpitations'];

      const result = service.recommendSpecialist(symptoms);

      expect(result).toBe('Cardiologist');
    });

    it('should recommend Dermatologist for skin-related symptoms', () => {
      const symptoms = ['skin rash', 'itching'];

      const result = service.recommendSpecialist(symptoms);

      expect(result).toBe('Dermatologist');
    });

    it('should recommend Neurologist for neurological symptoms', () => {
      const symptoms = ['severe headache', 'numbness'];

      const result = service.recommendSpecialist(symptoms);

      expect(result).toBe('Neurologist');
    });

    it('should recommend Orthopedic for bone/joint symptoms', () => {
      const symptoms = ['joint pain', 'back pain'];

      const result = service.recommendSpecialist(symptoms);

      expect(result).toBe('Orthopedic');
    });

    it('should recommend ENT Specialist for ear/nose/throat symptoms', () => {
      const symptoms = ['ear pain', 'sore throat'];

      const result = service.recommendSpecialist(symptoms);

      expect(result).toBe('ENT Specialist');
    });

    it('should recommend Ophthalmologist for eye-related symptoms', () => {
      const symptoms = ['blurred vision', 'eye pain'];

      const result = service.recommendSpecialist(symptoms);

      expect(result).toBe('Ophthalmologist');
    });

    it('should recommend Gastroenterologist for digestive symptoms', () => {
      const symptoms = ['stomach pain', 'nausea', 'diarrhea'];

      const result = service.recommendSpecialist(symptoms);

      expect(result).toBe('Gastroenterologist');
    });

    it('should recommend Pulmonologist for respiratory symptoms', () => {
      const symptoms = ['persistent cough', 'breathing difficulty'];

      const result = service.recommendSpecialist(symptoms);

      expect(result).toBe('Pulmonologist');
    });

    it('should recommend Psychiatrist for mental health symptoms', () => {
      const symptoms = ['anxiety', 'depression'];

      const result = service.recommendSpecialist(symptoms);

      expect(result).toBe('Psychiatrist');
    });

    it('should recommend General Physician for general symptoms', () => {
      const symptoms = ['fever', 'fatigue'];

      const result = service.recommendSpecialist(symptoms);

      expect(result).toBe('General Physician');
    });

    it('should handle empty symptoms array', () => {
      const symptoms: string[] = [];

      const result = service.recommendSpecialist(symptoms);

      expect(result).toBe('General Physician');
    });
  });

  describe('determineSeverity', () => {
    it('should return severe for emergency cases', () => {
      const symptoms = ['chest pain'];
      const conversationText = 'severe chest pain';
      const isEmergency = true;

      const result = service.determineSeverity(symptoms, conversationText, isEmergency);

      expect(result).toBe('severe');
    });

    it('should detect severe from keywords', () => {
      const symptoms = ['pain'];
      const conversationText = 'I have severe unbearable pain';
      const isEmergency = false;

      const result = service.determineSeverity(symptoms, conversationText, isEmergency);

      expect(result).toBe('severe');
    });

    it('should detect moderate from keywords', () => {
      const symptoms = ['headache'];
      const conversationText = 'I have persistent headaches affecting my daily activities';
      const isEmergency = false;

      const result = service.determineSeverity(symptoms, conversationText, isEmergency);

      expect(result).toBe('moderate');
    });

    it('should detect mild from keywords', () => {
      const symptoms = ['cough'];
      const conversationText = 'I have a mild occasional cough';
      const isEmergency = false;

      const result = service.determineSeverity(symptoms, conversationText, isEmergency);

      expect(result).toBe('mild');
    });

    it('should default to moderate when unclear', () => {
      const symptoms = ['fever'];
      const conversationText = 'I have fever';
      const isEmergency = false;

      const result = service.determineSeverity(symptoms, conversationText, isEmergency);

      expect(result).toBe('moderate');
    });
  });

  describe('calculateConfidence', () => {
    it('should return higher confidence with more symptoms and turns', () => {
      const symptoms = ['fever', 'cough', 'fatigue', 'headache'];
      const conversationTurns = 6;

      const result = service.calculateConfidence(symptoms, conversationTurns);

      expect(result).toBeGreaterThan(0.7);
    });

    it('should return lower confidence with fewer symptoms and turns', () => {
      const symptoms = ['fever'];
      const conversationTurns = 2;

      const result = service.calculateConfidence(symptoms, conversationTurns);

      expect(result).toBeLessThan(0.7);
    });

    it('should cap confidence at 0.9', () => {
      const symptoms = ['fever', 'cough', 'fatigue', 'headache', 'nausea'];
      const conversationTurns = 10;

      const result = service.calculateConfidence(symptoms, conversationTurns);

      expect(result).toBeLessThanOrEqual(0.9);
    });

    it('should handle empty symptoms', () => {
      const symptoms: string[] = [];
      const conversationTurns = 3;

      const result = service.calculateConfidence(symptoms, conversationTurns);

      expect(result).toBeGreaterThan(0);
      expect(result).toBeLessThanOrEqual(0.9);
    });
  });

  describe('analyzeSymptoms', () => {
    it('should perform complete analysis for non-emergency case', () => {
      const symptoms = ['fever', 'cough', 'fatigue'];
      const conversationText = 'I have moderate fever and persistent cough';
      const conversationTurns = 5;
      const preliminaryAssessment = 'Possible respiratory infection';
      const symptomSummary = 'Patient presents with fever, cough, and fatigue';
      const aiRecommendedSpecialist = 'Pulmonologist';
      const aiSeverity = 'moderate' as const;

      const result = service.analyzeSymptoms(
        symptoms,
        conversationText,
        conversationTurns,
        preliminaryAssessment,
        symptomSummary,
        aiRecommendedSpecialist,
        aiSeverity
      );

      expect(result.symptoms).toEqual(symptoms);
      expect(result.severity).toBe('moderate');
      expect(result.isEmergency).toBe(false);
      expect(result.recommendedSpecialist).toBe('Pulmonologist');
      expect(result.preliminaryAssessment).toBe(preliminaryAssessment);
      expect(result.symptomSummary).toBe(symptomSummary);
      expect(result.confidence).toBeGreaterThan(0);
    });

    it('should detect emergency and override severity', () => {
      const symptoms = ['chest pain', 'difficulty breathing'];
      const conversationText = 'I have severe chest pain and cannot breathe';
      const conversationTurns = 3;
      const preliminaryAssessment = 'Possible cardiac event';
      const symptomSummary = 'Patient presents with chest pain';
      const aiRecommendedSpecialist = 'Cardiologist';
      const aiSeverity = 'moderate' as const;

      const result = service.analyzeSymptoms(
        symptoms,
        conversationText,
        conversationTurns,
        preliminaryAssessment,
        symptomSummary,
        aiRecommendedSpecialist,
        aiSeverity
      );

      expect(result.isEmergency).toBe(true);
      expect(result.severity).toBe('severe');
    });

    it('should use rule-based specialist when AI recommendation is empty', () => {
      const symptoms = ['skin rash', 'itching'];
      const conversationText = 'I have a rash on my skin';
      const conversationTurns = 4;
      const preliminaryAssessment = 'Possible dermatological condition';
      const symptomSummary = 'Patient presents with skin rash';
      const aiRecommendedSpecialist = '';
      const aiSeverity = 'mild' as const;

      const result = service.analyzeSymptoms(
        symptoms,
        conversationText,
        conversationTurns,
        preliminaryAssessment,
        symptomSummary,
        aiRecommendedSpecialist,
        aiSeverity
      );

      expect(result.recommendedSpecialist).toBe('Dermatologist');
    });
  });
});
