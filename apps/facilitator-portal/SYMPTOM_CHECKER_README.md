# Symptom Checker UI Implementation

## Overview

The Symptom Checker UI is a conversational interface that allows facilitators to help patients describe their symptoms through an AI-powered chat interface. The system provides preliminary analysis and specialist recommendations.

## Components

### 1. SymptomChecker (Main Component)

**Location:** `src/components/symptom-checker/SymptomChecker.tsx`

The main orchestrator component that manages the entire symptom checking flow.

**Features:**

- Session initialization with patient context
- Message handling and API communication
- Emergency detection and modal display
- Progress tracking
- Analysis display upon completion

**Props:**

- `patientId`: Unique identifier for the patient
- `patientContext`: Patient demographics (age, gender, medical history)
- `onComplete`: Callback when assessment is complete
- `onBookAppointment`: Callback to book appointment with recommended specialist

### 2. SymptomCheckerChat

**Location:** `src/components/symptom-checker/SymptomCheckerChat.tsx`

Chat interface component with message display and input.

**Features:**

- Message history display with timestamps
- User/assistant message differentiation
- Auto-scroll to latest message
- Loading indicator
- Input form with validation

### 3. SymptomInputComponents

**Location:** `src/components/symptom-checker/SymptomInputComponents.tsx`

Reusable input components for different question types.

**Components:**

- `TextInput`: Multi-line text input for open-ended responses
- `MultipleChoice`: Radio-button style selection
- `SeverityScale`: Slider for rating symptom severity (1-10)

### 4. ProgressIndicator

**Location:** `src/components/symptom-checker/ProgressIndicator.tsx`

Visual progress bar showing assessment completion.

**Features:**

- Percentage-based progress bar
- Current step / total steps display
- Smooth animations

### 5. EmergencyWarningModal

**Location:** `src/components/symptom-checker/EmergencyWarningModal.tsx`

Modal dialog for critical symptom warnings.

**Features:**

- Prominent emergency styling
- Emergency hotline information (108/112)
- Options to seek immediate attention or continue assessment

### 6. AnalysisDisplay

**Location:** `src/components/symptom-checker/AnalysisDisplay.tsx`

Results display after assessment completion.

**Features:**

- Severity badge with color coding (mild/moderate/severe)
- Recommended specialist
- Symptom summary
- Preliminary assessment
- Confidence score
- Action buttons (book appointment, start new)

## API Integration

### SymptomCheckerAPI

**Location:** `src/lib/api/symptom-checker.ts`

API client for communicating with the AI service.

**Methods:**

- `startSession(data)`: Initialize new symptom checker session
- `respond(data)`: Send user response and get next question
- `getSession(sessionId)`: Retrieve session data

**Environment Variable:**

- `NEXT_PUBLIC_AI_SERVICE_URL`: AI service endpoint (default: http://localhost:3002)

## Types

**Location:** `src/types/symptom-checker.ts`

TypeScript interfaces for type safety:

- `PatientContext`: Patient demographics
- `Message`: Chat message structure
- `SymptomAnalysis`: Analysis results
- `SessionResponse`: API response format

## Usage Example

```tsx
import { SymptomChecker } from '@/components/symptom-checker';

function PatientAssessment() {
  const patientContext = {
    age: 35,
    gender: 'male',
    medicalHistory: [],
    currentMedications: [],
  };

  const handleComplete = (analysis) => {
    console.log('Assessment complete:', analysis);
  };

  const handleBookAppointment = (analysis) => {
    // Navigate to appointment booking
    router.push(`/appointments?specialist=${analysis.recommendedSpecialist}`);
  };

  return (
    <SymptomChecker
      patientId="patient-123"
      patientContext={patientContext}
      onComplete={handleComplete}
      onBookAppointment={handleBookAppointment}
    />
  );
}
```

## Testing

All components have comprehensive test coverage:

- **SymptomCheckerChat.test.tsx**: Message rendering, input handling, loading states
- **SymptomInputComponents.test.tsx**: Input component functionality
- **EmergencyWarningModal.test.tsx**: Modal display and interactions
- **ProgressIndicator.test.tsx**: Progress calculation and display
- **AnalysisDisplay.test.tsx**: Results display and actions

Run tests:

```bash
npm test -- symptom-checker
```

## Internationalization

Translation keys are defined in `public/en/common.json` under the `symptomChecker` namespace.

Supported languages:

- English (en)
- Hindi (hi)
- Tamil (ta)
- Telugu (te)
- Bengali (bn)
- Marathi (mr)
- Gujarati (gu)
- Kannada (kn)
- Malayalam (ml)
- Punjabi (pa)

## Styling

The components use Tailwind CSS for styling with a consistent design system:

- Blue primary color (#3b82f6)
- Severity colors: Green (mild), Yellow (moderate), Red (severe)
- Responsive design for mobile and desktop
- Smooth animations and transitions

## Requirements Validation

This implementation satisfies the following requirements:

**Requirement 3.1**: Conversational interface with clear, simple questions ✓
**Requirement 3.2**: Dynamic question generation based on responses ✓
**Requirement 3.3**: Preliminary analysis and specialist recommendation ✓
**Requirement 3.5**: Emergency symptom detection with urgent warning ✓

## Future Enhancements

- Voice input support for accessibility
- Image upload for visual symptoms
- Multi-lingual real-time translation
- Offline mode with local storage
- Integration with patient health records
