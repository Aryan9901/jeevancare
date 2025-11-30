import { GoogleGenerativeAI } from '@google/generative-ai';
import { Message, PatientContext } from '../types/symptom-checker.types';

export class GeminiService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    });
  }

  /**
   * Generate the next question based on conversation history
   */
  async generateNextQuestion(
    conversationHistory: Message[],
    patientContext: PatientContext
  ): Promise<string> {
    const systemPrompt = this.buildSystemPrompt(patientContext);
    const conversationText = this.formatConversationHistory(conversationHistory);

    const prompt = `${systemPrompt}

Conversation so far:
${conversationText}

Based on the conversation above, generate the next appropriate question to ask the patient. 
The question should be:
- Clear and simple to understand
- Focused on gathering specific symptom information
- Relevant to the symptoms already mentioned
- Helpful for determining the severity and nature of the condition

If you have enough information to make a preliminary assessment, respond with: "ASSESSMENT_READY"

Next question:`;

    const result = await this.model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    return text.trim();
  }

  /**
   * Extract symptoms from user response
   */
  async extractSymptoms(userResponse: string): Promise<string[]> {
    const prompt = `Extract all medical symptoms mentioned in the following text. 
Return only the symptoms as a comma-separated list, nothing else.
If no symptoms are found, return an empty string.

Text: "${userResponse}"

Symptoms:`;

    const result = await this.model.generateContent(prompt);
    const response = result.response;
    const text = response.text().trim();

    if (!text) {
      return [];
    }

    return text
      .split(',')
      .map((s: string) => s.trim())
      .filter((s: string) => s.length > 0);
  }

  /**
   * Generate preliminary assessment based on symptoms
   */
  async generatePreliminaryAssessment(
    symptoms: string[],
    conversationHistory: Message[],
    patientContext: PatientContext
  ): Promise<{
    assessment: string;
    recommendedSpecialist: string;
    severity: 'mild' | 'moderate' | 'severe';
  }> {
    const prompt = `You are a medical AI assistant. Based on the following information, provide a preliminary assessment.

Patient Information:
- Age: ${patientContext.age}
- Gender: ${patientContext.gender}
${patientContext.medicalHistory ? `- Medical History: ${patientContext.medicalHistory.join(', ')}` : ''}
${patientContext.currentMedications ? `- Current Medications: ${patientContext.currentMedications.join(', ')}` : ''}

Symptoms: ${symptoms.join(', ')}

Conversation Summary:
${this.formatConversationHistory(conversationHistory)}

Provide:
1. A brief preliminary assessment (2-3 sentences)
2. The most appropriate medical specialist to consult
3. Severity level (mild, moderate, or severe)

Format your response as:
ASSESSMENT: [your assessment]
SPECIALIST: [specialist name]
SEVERITY: [mild/moderate/severe]`;

    const result = await this.model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    return this.parseAssessmentResponse(text);
  }

  /**
   * Generate symptom summary for doctor
   */
  async generateSymptomSummary(
    symptoms: string[],
    conversationHistory: Message[],
    patientContext: PatientContext
  ): Promise<string> {
    const prompt = `Create a concise medical summary for a doctor based on the following patient information:

Patient Information:
- Age: ${patientContext.age}
- Gender: ${patientContext.gender}
${patientContext.medicalHistory ? `- Medical History: ${patientContext.medicalHistory.join(', ')}` : ''}
${patientContext.currentMedications ? `- Current Medications: ${patientContext.currentMedications.join(', ')}` : ''}

Reported Symptoms: ${symptoms.join(', ')}

Patient Responses:
${this.formatConversationHistory(conversationHistory.filter((m) => m.role === 'user'))}

Provide a professional medical summary in 3-4 sentences that a doctor can quickly review before consultation.`;

    const result = await this.model.generateContent(prompt);
    const response = result.response;
    return response.text().trim();
  }

  /**
   * Build system prompt with patient context
   */
  private buildSystemPrompt(patientContext: PatientContext): string {
    return `You are a medical symptom checker AI assistant. Your role is to ask clear, simple questions to understand the patient's symptoms and health condition.

Patient Context:
- Age: ${patientContext.age} years old
- Gender: ${patientContext.gender}
${patientContext.medicalHistory ? `- Medical History: ${patientContext.medicalHistory.join(', ')}` : '- No significant medical history'}
${patientContext.currentMedications ? `- Current Medications: ${patientContext.currentMedications.join(', ')}` : '- No current medications'}

Guidelines:
- Ask one question at a time
- Use simple, non-technical language
- Be empathetic and professional
- Focus on understanding: what symptoms, when they started, severity, and any related factors
- After gathering sufficient information (typically 5-7 exchanges), indicate readiness for assessment
- Do not provide medical advice or diagnosis`;
  }

  /**
   * Format conversation history for prompts
   */
  private formatConversationHistory(messages: Message[]): string {
    return messages
      .map((msg) => {
        const role = msg.role === 'user' ? 'Patient' : 'Assistant';
        return `${role}: ${msg.content}`;
      })
      .join('\n');
  }

  /**
   * Parse assessment response from Gemini
   */
  private parseAssessmentResponse(text: string): {
    assessment: string;
    recommendedSpecialist: string;
    severity: 'mild' | 'moderate' | 'severe';
  } {
    const assessmentMatch = text.match(/ASSESSMENT:\s*(.+?)(?=SPECIALIST:|$)/s);
    const specialistMatch = text.match(/SPECIALIST:\s*(.+?)(?=SEVERITY:|$)/s);
    const severityMatch = text.match(/SEVERITY:\s*(mild|moderate|severe)/i);

    const assessment = assessmentMatch
      ? assessmentMatch[1].trim()
      : 'Unable to generate assessment';
    const recommendedSpecialist = specialistMatch ? specialistMatch[1].trim() : 'General Physician';
    const severity = severityMatch
      ? (severityMatch[1].toLowerCase() as 'mild' | 'moderate' | 'severe')
      : 'moderate';

    return {
      assessment,
      recommendedSpecialist,
      severity,
    };
  }
}
