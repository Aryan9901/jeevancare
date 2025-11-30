import { GeminiService } from './gemini.service';
import { SessionManagerService } from './session-manager.service';
import { SymptomAnalysisService } from './symptom-analysis.service';
import { PatientContext, SessionResponse, SymptomAnalysis } from '../types/symptom-checker.types';

export class SymptomCheckerService {
  private geminiService: GeminiService;
  private sessionManager: SessionManagerService;
  private analysisService: SymptomAnalysisService;
  private readonly MAX_TURNS = parseInt(process.env.MAX_CONVERSATION_TURNS || '20');

  constructor() {
    this.geminiService = new GeminiService();
    this.sessionManager = new SessionManagerService();
    this.analysisService = new SymptomAnalysisService();
  }

  /**
   * Start a new symptom checker session
   */
  async startSession(patientId: string, patientContext: PatientContext): Promise<SessionResponse> {
    // Create new session
    const session = await this.sessionManager.createSession(patientId, patientContext);

    // Generate initial question
    const initialQuestion = this.getInitialQuestion();

    // Add assistant message to history
    await this.sessionManager.addMessage(session.sessionId, 'assistant', initialQuestion);

    return {
      sessionId: session.sessionId,
      question: initialQuestion,
      isComplete: false,
      isEmergency: false,
    };
  }

  /**
   * Process user response and continue conversation
   */
  async processResponse(sessionId: string, userResponse: string): Promise<SessionResponse> {
    // Get session
    const session = await this.sessionManager.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    if (session.status !== 'active') {
      throw new Error('Session is not active');
    }

    // Add user message to history
    await this.sessionManager.addMessage(sessionId, 'user', userResponse);

    // Extract symptoms from response
    const extractedSymptoms = await this.geminiService.extractSymptoms(userResponse);
    if (extractedSymptoms.length > 0) {
      await this.sessionManager.addSymptoms(sessionId, extractedSymptoms);
    }

    // Get updated session
    const updatedSession = await this.sessionManager.getSession(sessionId);
    if (!updatedSession) {
      throw new Error('Session not found after update');
    }

    // Check for emergency
    const conversationText = updatedSession.conversationHistory.map((m) => m.content).join(' ');
    const isEmergency = this.analysisService.detectEmergency(
      updatedSession.symptoms,
      conversationText
    );

    if (isEmergency) {
      await this.sessionManager.markAsEmergency(sessionId);

      // Complete session immediately with emergency status
      const emergencyAnalysis = await this.performEmergencyAnalysis(updatedSession);

      return {
        sessionId,
        isComplete: true,
        analysis: emergencyAnalysis,
        isEmergency: true,
      };
    }

    // Check if we have enough information or reached max turns
    const conversationTurns = updatedSession.conversationHistory.filter(
      (m) => m.role === 'user'
    ).length;

    const shouldComplete =
      conversationTurns >= 5 || // Minimum 5 turns
      conversationTurns >= this.MAX_TURNS; // Or max turns reached

    if (shouldComplete) {
      // Generate next question to check if AI thinks we're ready
      const nextQuestion = await this.geminiService.generateNextQuestion(
        updatedSession.conversationHistory,
        updatedSession.patientContext
      );

      if (nextQuestion.includes('ASSESSMENT_READY') || conversationTurns >= this.MAX_TURNS) {
        // Perform analysis and complete session
        const analysis = await this.performAnalysis(updatedSession);

        return {
          sessionId,
          isComplete: true,
          analysis,
          isEmergency: false,
        };
      }

      // Continue conversation
      await this.sessionManager.addMessage(sessionId, 'assistant', nextQuestion);

      return {
        sessionId,
        question: nextQuestion,
        isComplete: false,
        isEmergency: false,
      };
    }

    // Generate next question
    const nextQuestion = await this.geminiService.generateNextQuestion(
      updatedSession.conversationHistory,
      updatedSession.patientContext
    );

    // Add assistant message to history
    await this.sessionManager.addMessage(sessionId, 'assistant', nextQuestion);

    return {
      sessionId,
      question: nextQuestion,
      isComplete: false,
      isEmergency: false,
    };
  }

  /**
   * Get session data
   */
  async getSession(sessionId: string) {
    const session = await this.sessionManager.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }
    return session;
  }

  /**
   * Perform complete symptom analysis
   */
  private async performAnalysis(session: any): Promise<SymptomAnalysis> {
    // Generate preliminary assessment using Gemini
    const aiAssessment = await this.geminiService.generatePreliminaryAssessment(
      session.symptoms,
      session.conversationHistory,
      session.patientContext
    );

    // Generate symptom summary for doctor
    const symptomSummary = await this.geminiService.generateSymptomSummary(
      session.symptoms,
      session.conversationHistory,
      session.patientContext
    );

    // Perform rule-based analysis
    const conversationText = session.conversationHistory.map((m: any) => m.content).join(' ');

    const conversationTurns = session.conversationHistory.filter(
      (m: any) => m.role === 'user'
    ).length;

    const analysis = this.analysisService.analyzeSymptoms(
      session.symptoms,
      conversationText,
      conversationTurns,
      aiAssessment.assessment,
      symptomSummary,
      aiAssessment.recommendedSpecialist,
      aiAssessment.severity
    );

    // Save analysis to session
    await this.sessionManager.completeSession(session.sessionId, {
      severity: analysis.severity,
      recommendedSpecialist: analysis.recommendedSpecialist,
      preliminaryAssessment: analysis.preliminaryAssessment,
      symptomSummary: analysis.symptomSummary,
    });

    return analysis;
  }

  /**
   * Perform emergency analysis
   */
  private async performEmergencyAnalysis(session: any): Promise<SymptomAnalysis> {
    const symptomSummary = await this.geminiService.generateSymptomSummary(
      session.symptoms,
      session.conversationHistory,
      session.patientContext
    );

    const analysis: SymptomAnalysis = {
      symptoms: session.symptoms,
      severity: 'severe',
      isEmergency: true,
      recommendedSpecialist: 'Emergency Medicine',
      preliminaryAssessment:
        'EMERGENCY: The symptoms described may indicate a medical emergency. Immediate medical attention is required.',
      symptomSummary,
      confidence: 0.95,
    };

    await this.sessionManager.completeSession(session.sessionId, {
      severity: analysis.severity,
      recommendedSpecialist: analysis.recommendedSpecialist,
      preliminaryAssessment: analysis.preliminaryAssessment,
      symptomSummary: analysis.symptomSummary,
    });

    return analysis;
  }

  /**
   * Get initial question for symptom checker
   */
  private getInitialQuestion(): string {
    return "Hello! I'm here to help understand your symptoms. Can you please tell me what brings you here today? What symptoms are you experiencing?";
  }
}
