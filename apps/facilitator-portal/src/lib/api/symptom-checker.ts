import { StartSessionRequest, RespondRequest, SessionResponse } from '../../types/symptom-checker';

const AI_SERVICE_URL = process.env.NEXT_PUBLIC_AI_SERVICE_URL || 'http://localhost:3002';

export class SymptomCheckerAPI {
  /**
   * Start a new symptom checker session
   */
  static async startSession(data: StartSessionRequest): Promise<SessionResponse> {
    const response = await fetch(`${AI_SERVICE_URL}/api/ai/symptom-checker/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to start symptom checker session');
    }

    const result = await response.json();
    return result.data;
  }

  /**
   * Send a response to the symptom checker
   */
  static async respond(data: RespondRequest): Promise<SessionResponse> {
    const response = await fetch(`${AI_SERVICE_URL}/api/ai/symptom-checker/respond`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to process response');
    }

    const result = await response.json();
    return result.data;
  }

  /**
   * Get session data
   */
  static async getSession(sessionId: string): Promise<any> {
    const response = await fetch(`${AI_SERVICE_URL}/api/ai/symptom-checker/${sessionId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to get session');
    }

    const result = await response.json();
    return result.data;
  }
}
