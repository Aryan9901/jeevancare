import { RedisCache } from '@aarogya/database';
import { v4 as uuidv4 } from 'uuid';
import { SymptomCheckerSession, PatientContext, Message } from '../types/symptom-checker.types';

export class SessionManagerService {
  private redisCache: RedisCache;
  private readonly SESSION_PREFIX = 'symptom_checker:session:';
  private readonly SESSION_TTL = parseInt(process.env.SESSION_TTL_SECONDS || '3600');

  constructor() {
    this.redisCache = RedisCache.getInstance();
  }

  /**
   * Create a new symptom checker session
   */
  async createSession(
    patientId: string,
    patientContext: PatientContext
  ): Promise<SymptomCheckerSession> {
    const sessionId = uuidv4();
    const now = new Date();

    const session: SymptomCheckerSession = {
      sessionId,
      patientId,
      patientContext,
      conversationHistory: [],
      symptoms: [],
      isEmergency: false,
      createdAt: now,
      updatedAt: now,
      status: 'active',
    };

    await this.saveSession(session);
    return session;
  }

  /**
   * Get session by ID
   */
  async getSession(sessionId: string): Promise<SymptomCheckerSession | null> {
    const key = this.getSessionKey(sessionId);
    const session = await this.redisCache.get<SymptomCheckerSession>(key);

    if (!session) {
      return null;
    }

    // Convert date strings back to Date objects
    session.createdAt = new Date(session.createdAt);
    session.updatedAt = new Date(session.updatedAt);
    session.conversationHistory = session.conversationHistory.map((msg) => ({
      ...msg,
      timestamp: new Date(msg.timestamp),
    }));

    return session;
  }

  /**
   * Save session to Redis
   */
  async saveSession(session: SymptomCheckerSession): Promise<void> {
    const key = this.getSessionKey(session.sessionId);
    session.updatedAt = new Date();
    await this.redisCache.setWithExpiry(key, session, this.SESSION_TTL);
  }

  /**
   * Add message to conversation history
   */
  async addMessage(sessionId: string, role: 'user' | 'assistant', content: string): Promise<void> {
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    const message: Message = {
      role,
      content,
      timestamp: new Date(),
    };

    session.conversationHistory.push(message);
    await this.saveSession(session);
  }

  /**
   * Add symptoms to session
   */
  async addSymptoms(sessionId: string, symptoms: string[]): Promise<void> {
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    // Add only unique symptoms
    const uniqueSymptoms = [...new Set([...session.symptoms, ...symptoms])];
    session.symptoms = uniqueSymptoms;
    await this.saveSession(session);
  }

  /**
   * Mark session as emergency
   */
  async markAsEmergency(sessionId: string): Promise<void> {
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    session.isEmergency = true;
    await this.saveSession(session);
  }

  /**
   * Complete session with analysis
   */
  async completeSession(
    sessionId: string,
    analysis: {
      severity: 'mild' | 'moderate' | 'severe';
      recommendedSpecialist: string;
      preliminaryAssessment: string;
      symptomSummary: string;
    }
  ): Promise<void> {
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    session.status = 'completed';
    session.severity = analysis.severity;
    session.recommendedSpecialist = analysis.recommendedSpecialist;
    session.preliminaryAssessment = analysis.preliminaryAssessment;
    session.symptomSummary = analysis.symptomSummary;

    await this.saveSession(session);
  }

  /**
   * Delete session
   */
  async deleteSession(sessionId: string): Promise<void> {
    const key = this.getSessionKey(sessionId);
    await this.redisCache.delete(key);
  }

  /**
   * Check if session exists
   */
  async sessionExists(sessionId: string): Promise<boolean> {
    const key = this.getSessionKey(sessionId);
    return await this.redisCache.exists(key);
  }

  /**
   * Get all active sessions for a patient
   */
  async getPatientSessions(patientId: string): Promise<SymptomCheckerSession[]> {
    const pattern = `${this.SESSION_PREFIX}*`;
    const keys = await this.redisCache.getKeys(pattern);

    const sessions: SymptomCheckerSession[] = [];
    for (const key of keys) {
      const sessionId = key.replace(this.SESSION_PREFIX, '');
      const session = await this.getSession(sessionId);
      if (session && session.patientId === patientId) {
        sessions.push(session);
      }
    }

    return sessions;
  }

  /**
   * Get session key for Redis
   */
  private getSessionKey(sessionId: string): string {
    return `${this.SESSION_PREFIX}${sessionId}`;
  }
}
