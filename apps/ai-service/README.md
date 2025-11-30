# AI Service - Aarogya Connect

The AI Service provides intelligent symptom checking capabilities powered by Google's Gemini Flash API. It manages conversational symptom assessment, emergency detection, and specialist recommendations.

## Features

- **Conversational Symptom Checker**: Interactive AI-powered symptom assessment
- **Session Management**: Redis-based session storage with automatic expiration
- **Emergency Detection**: Real-time detection of emergency symptoms
- **Specialist Recommendation**: Rule-based and AI-powered specialist matching
- **Preliminary Assessment**: AI-generated preliminary medical assessment
- **Symptom Summary**: Doctor-ready symptom summaries

## Architecture

### Services

1. **SymptomCheckerService**: Main orchestration service
2. **GeminiService**: Integration with Google Gemini Flash API
3. **SessionManagerService**: Redis-based session management
4. **SymptomAnalysisService**: Rule-based symptom analysis and emergency detection

### API Endpoints

#### Start Symptom Checker Session

```
POST /api/ai/symptom-checker/start
```

Request:

```json
{
  "patientId": "uuid",
  "patientContext": {
    "age": 35,
    "gender": "male",
    "medicalHistory": ["diabetes"],
    "currentMedications": ["metformin"]
  }
}
```

Response:

```json
{
  "success": true,
  "data": {
    "sessionId": "uuid",
    "question": "Hello! I'm here to help...",
    "isComplete": false,
    "isEmergency": false
  }
}
```

#### Process User Response

```
POST /api/ai/symptom-checker/respond
```

Request:

```json
{
  "sessionId": "uuid",
  "response": "I have fever and cough"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "sessionId": "uuid",
    "question": "How long have you had these symptoms?",
    "isComplete": false,
    "isEmergency": false
  }
}
```

Or when complete:

```json
{
  "success": true,
  "data": {
    "sessionId": "uuid",
    "isComplete": true,
    "isEmergency": false,
    "analysis": {
      "symptoms": ["fever", "cough", "fatigue"],
      "severity": "moderate",
      "recommendedSpecialist": "General Physician",
      "preliminaryAssessment": "...",
      "symptomSummary": "...",
      "confidence": 0.85
    }
  }
}
```

#### Get Session Data

```
GET /api/ai/symptom-checker/:sessionId
```

## Configuration

### Environment Variables

```env
# Server
PORT=3003
NODE_ENV=development

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# Gemini API
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=gemini-1.5-flash

# Session
SESSION_TTL_SECONDS=3600
MAX_CONVERSATION_TURNS=20

# Emergency Keywords
EMERGENCY_KEYWORDS=chest pain,difficulty breathing,severe bleeding,...
```

## Development

### Install Dependencies

```bash
pnpm install
```

### Run Development Server

```bash
pnpm dev
```

### Run Tests

```bash
pnpm test
```

### Build

```bash
pnpm build
```

### Start Production

```bash
pnpm start
```

## Testing

The service includes comprehensive unit tests for:

- Emergency detection
- Specialist recommendation
- Severity determination
- Confidence calculation
- Complete symptom analysis

Run tests:

```bash
pnpm test
```

## Emergency Detection

The service automatically detects emergency symptoms including:

- Chest pain
- Difficulty breathing
- Severe bleeding
- Unconsciousness
- Stroke symptoms
- Heart attack symptoms
- Seizures
- Severe allergic reactions

When an emergency is detected:

1. Session is immediately marked as emergency
2. Analysis is completed with severity "severe"
3. Specialist recommendation is "Emergency Medicine"
4. Frontend should display urgent warning

## Specialist Recommendation Logic

The service uses a hybrid approach:

1. **AI-based**: Gemini Flash analyzes symptoms and recommends specialist
2. **Rule-based**: Fallback system based on symptom keywords
3. **Validation**: Rule-based system validates AI recommendations

Supported specialists:

- General Physician
- Cardiologist
- Dermatologist
- Neurologist
- Orthopedic
- Pediatrician
- Gynecologist
- Psychiatrist
- ENT Specialist
- Ophthalmologist
- Gastroenterologist
- Pulmonologist
- Endocrinologist
- Urologist
- Nephrologist

## Session Management

Sessions are stored in Redis with:

- Automatic expiration (default: 1 hour)
- Conversation history
- Extracted symptoms
- Patient context
- Analysis results

## Requirements Validation

This implementation satisfies:

- **Requirement 3.1**: Conversational interface with clear questions
- **Requirement 3.2**: Dynamic follow-up questions based on responses
- **Requirement 3.3**: Preliminary analysis and specialist recommendation
- **Requirement 3.5**: Emergency symptom detection with alerts
- **Requirement 3.6**: Secure storage of interaction data

## Future Enhancements

- Custom ML model for symptom analysis
- Multi-lingual support
- Integration with health records service
- Advanced analytics and reporting
- A/B testing for different prompting strategies
