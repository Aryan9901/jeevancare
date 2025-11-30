import { SymptomAnalysis, SpecialistType } from '../types/symptom-checker.types';
import { ModelInferenceService } from '../ml/model-inference.service';

export class SymptomAnalysisService {
  private emergencyKeywords: string[];
  private mlModel: ModelInferenceService | null = null;
  private useMlModel: boolean = false;

  constructor(mlModel?: ModelInferenceService) {
    this.mlModel = mlModel || null;
    this.useMlModel = !!mlModel;
    const keywords = process.env.EMERGENCY_KEYWORDS || '';
    this.emergencyKeywords = keywords
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter((k) => k.length > 0);

    // Default emergency keywords if not configured
    if (this.emergencyKeywords.length === 0) {
      this.emergencyKeywords = [
        'chest pain',
        'difficulty breathing',
        'severe bleeding',
        'unconscious',
        'stroke',
        'heart attack',
        'seizure',
        'severe headache',
        'loss of consciousness',
        'severe abdominal pain',
        'suicidal thoughts',
        'severe allergic reaction',
        'choking',
        'severe burn',
      ];
    }
  }

  /**
   * Detect if symptoms indicate a medical emergency
   */
  detectEmergency(symptoms: string[], conversationText: string): boolean {
    const allText = [...symptoms, conversationText].join(' ').toLowerCase();

    return this.emergencyKeywords.some((keyword) => allText.includes(keyword));
  }

  /**
   * Recommend specialist using ML model
   */
  async recommendSpecialistML(symptoms: string[]): Promise<{
    specialist: SpecialistType;
    confidence: number;
  }> {
    if (!this.mlModel) {
      throw new Error('ML model not initialized');
    }

    const prediction = await this.mlModel.predict(symptoms);
    return {
      specialist: prediction.specialist as SpecialistType,
      confidence: prediction.confidence,
    };
  }

  /**
   * Recommend specialist based on symptoms
   * This is a rule-based system that can be enhanced with ML
   */
  recommendSpecialist(symptoms: string[]): SpecialistType {
    const symptomsLower = symptoms.map((s) => s.toLowerCase());
    const symptomsText = symptomsLower.join(' ');

    // Cardiology
    if (
      symptomsText.includes('chest') ||
      symptomsText.includes('heart') ||
      symptomsText.includes('palpitation') ||
      symptomsText.includes('blood pressure')
    ) {
      return 'Cardiologist';
    }

    // Dermatology
    if (
      symptomsText.includes('skin') ||
      symptomsText.includes('rash') ||
      symptomsText.includes('acne') ||
      symptomsText.includes('itch')
    ) {
      return 'Dermatologist';
    }

    // Neurology
    if (
      symptomsText.includes('headache') ||
      symptomsText.includes('migraine') ||
      symptomsText.includes('seizure') ||
      symptomsText.includes('numbness') ||
      symptomsText.includes('tremor')
    ) {
      return 'Neurologist';
    }

    // Orthopedic
    if (
      symptomsText.includes('bone') ||
      symptomsText.includes('joint') ||
      symptomsText.includes('fracture') ||
      symptomsText.includes('sprain') ||
      symptomsText.includes('back pain')
    ) {
      return 'Orthopedic';
    }

    // ENT
    if (
      symptomsText.includes('ear') ||
      symptomsText.includes('nose') ||
      symptomsText.includes('throat') ||
      symptomsText.includes('hearing') ||
      symptomsText.includes('sinus')
    ) {
      return 'ENT Specialist';
    }

    // Ophthalmology
    if (
      symptomsText.includes('eye') ||
      symptomsText.includes('vision') ||
      symptomsText.includes('blind')
    ) {
      return 'Ophthalmologist';
    }

    // Gastroenterology
    if (
      symptomsText.includes('stomach') ||
      symptomsText.includes('abdomen') ||
      symptomsText.includes('digestive') ||
      symptomsText.includes('nausea') ||
      symptomsText.includes('diarrhea') ||
      symptomsText.includes('constipation')
    ) {
      return 'Gastroenterologist';
    }

    // Pulmonology
    if (
      symptomsText.includes('lung') ||
      symptomsText.includes('breathing') ||
      symptomsText.includes('cough') ||
      symptomsText.includes('asthma')
    ) {
      return 'Pulmonologist';
    }

    // Psychiatry
    if (
      symptomsText.includes('anxiety') ||
      symptomsText.includes('depression') ||
      symptomsText.includes('mental') ||
      symptomsText.includes('stress')
    ) {
      return 'Psychiatrist';
    }

    // Endocrinology
    if (
      symptomsText.includes('diabetes') ||
      symptomsText.includes('thyroid') ||
      symptomsText.includes('hormone')
    ) {
      return 'Endocrinologist';
    }

    // Urology
    if (
      symptomsText.includes('urinary') ||
      symptomsText.includes('kidney') ||
      symptomsText.includes('bladder')
    ) {
      return 'Urologist';
    }

    // Nephrology
    if (symptomsText.includes('kidney') || symptomsText.includes('renal')) {
      return 'Nephrologist';
    }

    // Default to General Physician
    return 'General Physician';
  }

  /**
   * Determine severity based on symptoms and context
   */
  determineSeverity(
    symptoms: string[],
    conversationText: string,
    isEmergency: boolean
  ): 'mild' | 'moderate' | 'severe' {
    if (isEmergency) {
      return 'severe';
    }

    const allText = [...symptoms, conversationText].join(' ').toLowerCase();

    // Severe indicators
    const severeIndicators = [
      'severe',
      'intense',
      'unbearable',
      'extreme',
      'acute',
      'sudden',
      'worsening rapidly',
    ];

    if (severeIndicators.some((indicator) => allText.includes(indicator))) {
      return 'severe';
    }

    // Moderate indicators
    const moderateIndicators = [
      'moderate',
      'persistent',
      'recurring',
      'frequent',
      'affecting daily',
    ];

    if (moderateIndicators.some((indicator) => allText.includes(indicator))) {
      return 'moderate';
    }

    // Mild indicators
    const mildIndicators = ['mild', 'slight', 'occasional', 'minor', 'manageable'];

    if (mildIndicators.some((indicator) => allText.includes(indicator))) {
      return 'mild';
    }

    // Default to moderate if unclear
    return 'moderate';
  }

  /**
   * Calculate confidence score for the analysis
   */
  calculateConfidence(symptoms: string[], conversationTurns: number): number {
    // Base confidence on number of symptoms and conversation depth
    let confidence = 0.5;

    // More symptoms increase confidence
    if (symptoms.length >= 3) {
      confidence += 0.2;
    } else if (symptoms.length >= 2) {
      confidence += 0.1;
    }

    // More conversation turns increase confidence
    if (conversationTurns >= 5) {
      confidence += 0.2;
    } else if (conversationTurns >= 3) {
      confidence += 0.1;
    }

    // Cap at 0.9 (never 100% confident without doctor review)
    return Math.min(confidence, 0.9);
  }

  /**
   * Perform complete symptom analysis with ML model
   */
  async analyzeSymptomsML(
    symptoms: string[],
    conversationText: string,
    conversationTurns: number,
    preliminaryAssessment: string,
    symptomSummary: string,
    aiSeverity: 'mild' | 'moderate' | 'severe'
  ): Promise<SymptomAnalysis> {
    const isEmergency = this.detectEmergency(symptoms, conversationText);

    // Use ML model for specialist recommendation
    let recommendedSpecialist: SpecialistType;
    let mlConfidence = 0;

    if (this.useMlModel && this.mlModel) {
      try {
        const mlPrediction = await this.recommendSpecialistML(symptoms);
        recommendedSpecialist = mlPrediction.specialist;
        mlConfidence = mlPrediction.confidence;
      } catch (error) {
        console.error('ML prediction failed, falling back to rule-based:', error);
        recommendedSpecialist = this.recommendSpecialist(symptoms);
      }
    } else {
      recommendedSpecialist = this.recommendSpecialist(symptoms);
    }

    const ruleBasedSeverity = this.determineSeverity(symptoms, conversationText, isEmergency);
    const severity = isEmergency ? 'severe' : aiSeverity || ruleBasedSeverity;

    const baseConfidence = this.calculateConfidence(symptoms, conversationTurns);
    // Combine ML confidence with base confidence if ML was used
    const confidence =
      this.useMlModel && mlConfidence > 0 ? (baseConfidence + mlConfidence) / 2 : baseConfidence;

    return {
      symptoms,
      severity,
      isEmergency,
      recommendedSpecialist,
      preliminaryAssessment,
      symptomSummary,
      confidence,
    };
  }

  /**
   * Perform complete symptom analysis
   */
  analyzeSymptoms(
    symptoms: string[],
    conversationText: string,
    conversationTurns: number,
    preliminaryAssessment: string,
    symptomSummary: string,
    aiRecommendedSpecialist: string,
    aiSeverity: 'mild' | 'moderate' | 'severe'
  ): SymptomAnalysis {
    const isEmergency = this.detectEmergency(symptoms, conversationText);

    // Use AI recommendations but validate with rule-based system
    const ruleBasedSpecialist = this.recommendSpecialist(symptoms);
    const recommendedSpecialist = aiRecommendedSpecialist || ruleBasedSpecialist;

    const ruleBasedSeverity = this.determineSeverity(symptoms, conversationText, isEmergency);
    const severity = isEmergency ? 'severe' : aiSeverity || ruleBasedSeverity;

    const confidence = this.calculateConfidence(symptoms, conversationTurns);

    return {
      symptoms,
      severity,
      isEmergency,
      recommendedSpecialist,
      preliminaryAssessment,
      symptomSummary,
      confidence,
    };
  }
}
