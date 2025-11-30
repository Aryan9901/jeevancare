# Design Document

## Overview

Aarogya Connect is a cloud-native, microservices-based digital health platform designed to bridge the healthcare gap between urban and rural India. The platform leverages modern web technologies, AI/ML capabilities, and real-time communication protocols to deliver accessible, high-quality telemedicine services.

The system architecture follows a hub-and-spoke model where specialist doctors (hub) connect with patients at rural nodal centers (spoke) through a technology-enabled platform. The design prioritizes scalability, security, accessibility, and performance optimization for low-bandwidth environments.

### Design Principles

1. **Accessibility First**: Multi-lingual support, intuitive UI/UX, and offline capabilities for users with varying digital literacy
2. **Security by Design**: End-to-end encryption, HIPAA compliance, and comprehensive audit logging
3. **Scalability**: Microservices architecture with auto-scaling capabilities to handle growing user base
4. **Performance**: Optimized for low-bandwidth networks with adaptive streaming and intelligent caching
5. **Modularity**: Independent services that can be developed, deployed, and scaled independently
6. **Resilience**: Fault-tolerant design with graceful degradation and automatic recovery

## Architecture

### High-Level Architecture

The platform follows a three-tier microservices architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                     Presentation Layer                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Patient    │  │    Doctor    │  │ Facilitator  │      │
│  │    Portal    │  │    Portal    │  │    Portal    │      │
│  │  (Next.js)   │  │  (Next.js)   │  │  (Next.js)   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      API Gateway Layer                       │
│              (Kong / AWS API Gateway)                        │
│         Authentication, Rate Limiting, Routing               │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Application Layer                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │   User   │ │Consult-  │ │   AI     │ │  Health  │      │
│  │ Service  │ │  ation   │ │ Service  │ │  Record  │      │
│  │          │ │ Service  │ │          │ │  Service │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │Schedule  │ │Prescri-  │ │  WebRTC  │ │Analytics │      │
│  │ Service  │ │  ption   │ │ Signaling│ │ Service  │      │
│  │          │ │ Service  │ │  Server  │ │          │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
└─────────────────────────────────────────────────────────────┘
```

                            │
                            ▼

┌─────────────────────────────────────────────────────────────┐
│ Data Layer │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │
│ │ PostgreSQL │ │ MongoDB │ │ Redis │ │
│ │ (Relational) │ │ (Documents) │ │ (Cache) │ │
│ └──────────────┘ └──────────────┘ └──────────────┘ │
└─────────────────────────────────────────────────────────────┘
│
▼
┌─────────────────────────────────────────────────────────────┐
│ External Services │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │
│ │ Gemini │ │ SMS │ │ Email │ │
│ │ Flash API │ │ Gateway │ │ Service │ │
│ └──────────────┘ └──────────────┘ └──────────────┘ │
└─────────────────────────────────────────────────────────────┘

```

### Microservices Architecture

Each service is independently deployable and scalable:

1. **User Service**: Handles authentication, authorization, user profiles, and role management
2. **Consultation Service**: Manages consultation lifecycle, video session coordination, and consultation records
3. **AI Service**: Integrates Gemini Flash API for symptom checking, clinical notes, and chatbot
4. **Health Record Service**: Manages patient health records, medical history, and document storage
5. **Schedule Service**: Handles appointment booking, doctor availability, and calendar management
6. **Prescription Service**: Manages e-prescription generation, drug database, and prescription history
7. **WebRTC Signaling Server**: Coordinates peer-to-peer video connections and handles signaling
8. **Analytics Service**: Processes usage data, generates reports, and provides insights

### Technology Stack

**Frontend**
- Framework: Next.js 14+ (App Router)
- Language: TypeScript
- Styling: Tailwind CSS with custom design system
- State Management: Zustand / React Context
- Real-time Communication: Socket.io-client, WebRTC
- Internationalization: next-i18next
- Forms: React Hook Form with Zod validation
- UI Components: Radix UI / shadcn/ui for accessibility

**Backend**
- Runtime: Node.js 20+ LTS
- Framework: NestJS (for microservices architecture)
- Language: TypeScript
- API: RESTful APIs + GraphQL (for complex queries)
- Real-time: Socket.io for WebSocket connections
- WebRTC: mediasoup for SFU (Selective Forwarding Unit)

**Databases**
- Relational: PostgreSQL 15+ (user data, appointments, prescriptions)
- Document: MongoDB 7+ (health records, consultation notes, unstructured data)
- Cache: Redis 7+ (session management, real-time data, rate limiting)
- Search: Elasticsearch (for medical records and drug database search)

**AI/ML**
- Primary AI: Google Gemini Flash API
- Symptom Checker: Custom ML model (TensorFlow/PyTorch) trained on medical datasets
- NLP: For multi-lingual support and medical term extraction

**Infrastructure**
- Cloud Provider: AWS (or Google Cloud Platform)
- Container Orchestration: Kubernetes (EKS)
- Service Mesh: Istio (for service-to-service communication)
- API Gateway: Kong or AWS API Gateway
- CDN: CloudFront for static assets
- Storage: S3 for medical documents and reports
- Monitoring: Prometheus + Grafana
- Logging: ELK Stack (Elasticsearch, Logstash, Kibana)
- CI/CD: GitHub Actions + ArgoCD

**Security**
- Authentication: JWT with refresh tokens
- Authorization: RBAC (Role-Based Access Control)
- Encryption: TLS 1.3, AES-256 for data at rest
- Secrets Management: AWS Secrets Manager / HashiCorp Vault
- API Security: Rate limiting, CORS, input validation

## Components and Interfaces

### 1. User Service

**Responsibilities**
- User registration and authentication
- Role-based access control (Patient, Doctor, Facilitator, Admin)
- Profile management
- Password reset and account recovery
- Multi-factor authentication for doctors and facilitators

**API Endpoints**
```

POST /api/auth/register - Register new user
POST /api/auth/login - User login
POST /api/auth/logout - User logout
POST /api/auth/refresh - Refresh access token
POST /api/auth/forgot-password - Initiate password reset
POST /api/auth/reset-password - Complete password reset
GET /api/users/profile - Get user profile
PUT /api/users/profile - Update user profile
POST /api/users/mfa/enable - Enable MFA
POST /api/users/mfa/verify - Verify MFA token

````

**Database Schema (PostgreSQL)**
```sql
users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('patient', 'doctor', 'facilitator', 'admin'),
  is_verified BOOLEAN DEFAULT FALSE,
  mfa_enabled BOOLEAN DEFAULT FALSE,
  mfa_secret VARCHAR(255),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

user_profiles (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  date_of_birth DATE,
  gender ENUM('male', 'female', 'other'),
  language_preference VARCHAR(10),
  address JSONB,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

doctor_profiles (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  specialization VARCHAR(100),
  license_number VARCHAR(50) UNIQUE,
  qualifications JSONB,
  experience_years INTEGER,
  languages JSONB,
  consultation_fee DECIMAL(10,2),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

facilitator_profiles (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  nodal_center_id UUID,
  training_completed BOOLEAN,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
````

### 2. Consultation Service

**Responsibilities**

- Manage consultation lifecycle (scheduled, in-progress, completed, cancelled)
- Coordinate video sessions
- Store consultation metadata
- Handle consultation notes and summaries

**API Endpoints**

```
POST   /api/consultations                    - Create consultation
GET    /api/consultations/:id                - Get consultation details
PUT    /api/consultations/:id                - Update consultation
POST   /api/consultations/:id/start          - Start video consultation
POST   /api/consultations/:id/end            - End consultation
GET    /api/consultations/doctor/:doctorId   - Get doctor's consultations
GET    /api/consultations/patient/:patientId - Get patient's consultations
POST   /api/consultations/:id/notes          - Add consultation notes
```

**Database Schema (PostgreSQL)**

```sql
consultations (
  id UUID PRIMARY KEY,
  patient_id UUID REFERENCES users(id),
  doctor_id UUID REFERENCES users(id),
  facilitator_id UUID REFERENCES users(id),
  appointment_id UUID REFERENCES appointments(id),
  status ENUM('scheduled', 'in_progress', 'completed', 'cancelled'),
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  duration_minutes INTEGER,
  consultation_type VARCHAR(50),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

consultation_notes (
  id UUID PRIMARY KEY,
  consultation_id UUID REFERENCES consultations(id),
  notes TEXT,
  diagnosis TEXT,
  ai_generated BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
```

**MongoDB Schema**

```javascript
{
  _id: ObjectId,
  consultation_id: UUID,
  patient_id: UUID,
  doctor_id: UUID,
  symptom_summary: {
    symptoms: [String],
    duration: String,
    severity: String,
    ai_analysis: String
  },
  clinical_notes: {
    subjective: String,
    objective: String,
    assessment: String,
    plan: String
  },
  ai_suggestions: [{
    type: String,
    suggestion: String,
    confidence: Number,
    references: [String]
  }],
  transcript: String,
  created_at: Date,
  updated_at: Date
}
```

### 3. AI Service

**Responsibilities**

- Symptom checker conversational interface
- Real-time transcription during consultations
- Clinical note generation
- Decision support for doctors
- Multi-lingual chatbot for patients and facilitators

**API Endpoints**

```
POST   /api/ai/symptom-checker/start         - Start symptom check session
POST   /api/ai/symptom-checker/respond       - Process user response
GET    /api/ai/symptom-checker/:sessionId    - Get session data
POST   /api/ai/transcribe                    - Real-time transcription
POST   /api/ai/generate-notes                - Generate clinical notes
POST   /api/ai/decision-support              - Get diagnostic suggestions
POST   /api/ai/chatbot/message               - Send message to chatbot
```

**Integration with Gemini Flash API**

```typescript
interface GeminiConfig {
  apiKey: string;
  model: "gemini-flash-1.5";
  temperature: number;
  maxTokens: number;
}

interface SymptomCheckerPrompt {
  systemPrompt: string;
  conversationHistory: Message[];
  patientContext: {
    age: number;
    gender: string;
    medicalHistory: string[];
  };
}

interface ClinicalNotesPrompt {
  transcript: string;
  symptomSummary: string;
  patientHistory: string;
  format: "SOAP" | "narrative";
}
```

**Symptom Checker Logic Flow**

```
1. Initialize session with patient demographics
2. Start with general questions (chief complaint)
3. Use Gemini to generate contextual follow-up questions
4. Collect responses and build symptom profile
5. Analyze symptoms using custom ML model
6. Generate preliminary assessment
7. Recommend specialist type
8. Create summary for doctor review
```

### 4. Health Record Service

**Responsibilities**

- Store and retrieve patient health records
- Manage medical documents (reports, images)
- Provide secure access to authorized users
- Handle document uploads and downloads

**API Endpoints**

```
GET    /api/health-records/patient/:patientId  - Get patient records
POST   /api/health-records/documents           - Upload document
GET    /api/health-records/documents/:id       - Download document
DELETE /api/health-records/documents/:id       - Delete document
GET    /api/health-records/timeline/:patientId - Get health timeline
POST   /api/health-records/share               - Generate share link
```

**MongoDB Schema**

```javascript
{
  _id: ObjectId,
  patient_id: UUID,
  record_type: String, // 'consultation', 'lab_report', 'prescription', 'imaging'
  date: Date,
  title: String,
  description: String,
  documents: [{
    file_id: String,
    file_name: String,
    file_type: String,
    file_size: Number,
    s3_url: String,
    uploaded_at: Date
  }],
  metadata: {
    doctor_id: UUID,
    consultation_id: UUID,
    tags: [String]
  },
  access_log: [{
    accessed_by: UUID,
    accessed_at: Date,
    action: String
  }],
  created_at: Date,
  updated_at: Date
}
```

### 5. Schedule Service

**Responsibilities**

- Manage doctor availability
- Handle appointment booking
- Send reminders and notifications
- Prevent double-booking

**API Endpoints**

```
GET    /api/schedule/availability/:doctorId    - Get doctor availability
POST   /api/schedule/availability              - Set availability
POST   /api/appointments                       - Book appointment
GET    /api/appointments/:id                   - Get appointment details
PUT    /api/appointments/:id                   - Update appointment
DELETE /api/appointments/:id                   - Cancel appointment
GET    /api/appointments/doctor/:doctorId      - Get doctor's appointments
GET    /api/appointments/patient/:patientId    - Get patient's appointments
```

**Database Schema (PostgreSQL)**

```sql
doctor_availability (
  id UUID PRIMARY KEY,
  doctor_id UUID REFERENCES users(id),
  day_of_week INTEGER, -- 0-6 (Sunday-Saturday)
  start_time TIME,
  end_time TIME,
  slot_duration_minutes INTEGER DEFAULT 30,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

appointments (
  id UUID PRIMARY KEY,
  patient_id UUID REFERENCES users(id),
  doctor_id UUID REFERENCES users(id),
  facilitator_id UUID REFERENCES users(id),
  nodal_center_id UUID,
  scheduled_time TIMESTAMP,
  duration_minutes INTEGER,
  status ENUM('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled'),
  cancellation_reason TEXT,
  reminder_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
```

### 6. Prescription Service

**Responsibilities**

- Generate digital prescriptions
- Manage drug database
- Store prescription history
- Handle digital signatures

**API Endpoints**

```
POST   /api/prescriptions                    - Create prescription
GET    /api/prescriptions/:id                - Get prescription
GET    /api/prescriptions/patient/:patientId - Get patient prescriptions
GET    /api/drugs/search                     - Search drug database
GET    /api/drugs/:id                        - Get drug details
```

**Database Schema (PostgreSQL)**

```sql
prescriptions (
  id UUID PRIMARY KEY,
  consultation_id UUID REFERENCES consultations(id),
  patient_id UUID REFERENCES users(id),
  doctor_id UUID REFERENCES users(id),
  prescription_date DATE,
  digital_signature TEXT,
  notes TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

prescription_items (
  id UUID PRIMARY KEY,
  prescription_id UUID REFERENCES prescriptions(id),
  drug_id UUID REFERENCES drugs(id),
  dosage VARCHAR(100),
  frequency VARCHAR(100),
  duration VARCHAR(100),
  instructions TEXT,
  created_at TIMESTAMP
)

drugs (
  id UUID PRIMARY KEY,
  name VARCHAR(255),
  generic_name VARCHAR(255),
  category VARCHAR(100),
  manufacturer VARCHAR(255),
  description TEXT,
  side_effects TEXT,
  contraindications TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
```

### 7. WebRTC Signaling Server

**Responsibilities**

- Coordinate peer-to-peer connections
- Handle ICE candidate exchange
- Manage TURN/STUN servers for NAT traversal
- Monitor connection quality

**WebSocket Events**

```
Client -> Server:
- join-room: Join consultation room
- offer: Send WebRTC offer
- answer: Send WebRTC answer
- ice-candidate: Send ICE candidate
- leave-room: Leave consultation room

Server -> Client:
- user-joined: Notify user joined
- user-left: Notify user left
- offer: Forward offer
- answer: Forward answer
- ice-candidate: Forward ICE candidate
- connection-quality: Connection quality metrics
```

**WebRTC Configuration**

```typescript
const rtcConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    {
      urls: "turn:turn.aarogya.com:3478",
      username: "user",
      credential: "pass",
    },
  ],
  iceCandidatePoolSize: 10,
  bundlePolicy: "max-bundle",
  rtcpMuxPolicy: "require",
};

// Adaptive bitrate for low bandwidth
const videoConstraints = {
  width: { ideal: 1280, max: 1920 },
  height: { ideal: 720, max: 1080 },
  frameRate: { ideal: 30, max: 30 },
  facingMode: "user",
};
```

### 8. Analytics Service

**Responsibilities**

- Collect and process usage metrics
- Generate reports and dashboards
- Provide predictive insights
- Track KPIs

**API Endpoints**

```
GET    /api/analytics/dashboard              - Get dashboard metrics
GET    /api/analytics/consultations          - Consultation analytics
GET    /api/analytics/doctors                - Doctor performance
GET    /api/analytics/nodal-centers          - Nodal center metrics
GET    /api/analytics/health-trends          - Health trend analysis
POST   /api/analytics/export                 - Export report
```

## Data Models

### Core Entities and Relationships

```
User (1) ──── (1) UserProfile
  │
  ├── (1) ──── (0..1) DoctorProfile
  ├── (1) ──── (0..1) FacilitatorProfile
  │
  ├── (1) ──── (0..*) Appointments (as Patient)
  ├── (1) ──── (0..*) Appointments (as Doctor)
  ├── (1) ──── (0..*) Consultations (as Patient)
  ├── (1) ──── (0..*) Consultations (as Doctor)
  ├── (1) ──── (0..*) HealthRecords
  └── (1) ──── (0..*) Prescriptions

Appointment (1) ──── (0..1) Consultation
Consultation (1) ──── (0..*) ConsultationNotes
Consultation (1) ──── (0..1) Prescription
Prescription (1) ──── (1..*) PrescriptionItems
PrescriptionItem (*) ──── (1) Drug
```

## Error Handling

### Error Response Format

All API errors follow a consistent format:

```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
    timestamp: string;
    requestId: string;
  };
}
```

### Error Categories

1. **Authentication Errors (401)**

   - INVALID_CREDENTIALS
   - TOKEN_EXPIRED
   - TOKEN_INVALID
   - MFA_REQUIRED

2. **Authorization Errors (403)**

   - INSUFFICIENT_PERMISSIONS
   - RESOURCE_ACCESS_DENIED

3. **Validation Errors (400)**

   - INVALID_INPUT
   - MISSING_REQUIRED_FIELD
   - INVALID_FORMAT

4. **Resource Errors (404)**

   - RESOURCE_NOT_FOUND
   - USER_NOT_FOUND
   - APPOINTMENT_NOT_FOUND

5. **Business Logic Errors (422)**

   - APPOINTMENT_SLOT_UNAVAILABLE
   - CONSULTATION_ALREADY_STARTED
   - PRESCRIPTION_ALREADY_EXISTS

6. **Server Errors (500)**
   - INTERNAL_SERVER_ERROR
   - DATABASE_ERROR
   - EXTERNAL_SERVICE_ERROR

### Error Handling Strategy

```typescript
// Global error handler middleware
class GlobalErrorHandler {
  handle(error: Error, context: ExecutionContext) {
    if (error instanceof ValidationError) {
      return this.handleValidationError(error);
    }
    if (error instanceof AuthenticationError) {
      return this.handleAuthError(error);
    }
    if (error instanceof BusinessLogicError) {
      return this.handleBusinessError(error);
    }

    // Log unexpected errors
    logger.error("Unexpected error", { error, context });

    return this.handleInternalError(error);
  }
}
```

### Retry Logic

For external service calls (Gemini API, SMS gateway):

```typescript
const retryConfig = {
  maxRetries: 3,
  backoff: "exponential",
  initialDelay: 1000,
  maxDelay: 10000,
  retryableErrors: ["NETWORK_ERROR", "TIMEOUT", "SERVICE_UNAVAILABLE"],
};
```

## Testing Strategy

### Testing Pyramid

```
                    ┌─────────────┐
                    │   E2E Tests │  (10%)
                    │   Cypress   │
                    └─────────────┘
                  ┌───────────────────┐
                  │ Integration Tests │  (30%)
                  │  Jest + Supertest │
                  └───────────────────┘
              ┌─────────────────────────────┐
              │       Unit Tests            │  (60%)
              │  Jest + Testing Library     │
              └─────────────────────────────┘
```

### Unit Testing

**Coverage Requirements**: Minimum 80% code coverage

**Tools**: Jest, React Testing Library

**Focus Areas**:

- Business logic functions
- React components
- API endpoints
- Utility functions
- Validation logic

**Example Test Structure**:

```typescript
describe("SymptomChecker", () => {
  describe("processSymptoms", () => {
    it("should analyze symptoms and recommend specialist", async () => {
      const symptoms = ["fever", "cough", "fatigue"];
      const result = await symptomChecker.processSymptoms(symptoms);

      expect(result.recommendedSpecialist).toBe("General Physician");
      expect(result.severity).toBe("moderate");
    });

    it("should detect emergency symptoms", async () => {
      const symptoms = ["chest pain", "difficulty breathing"];
      const result = await symptomChecker.processSymptoms(symptoms);

      expect(result.isEmergency).toBe(true);
    });
  });
});
```

### Integration Testing

**Tools**: Jest, Supertest, Testcontainers

**Focus Areas**:

- API endpoint integration
- Database operations
- Service-to-service communication
- External API integration (mocked)

**Example Test**:

```typescript
describe("Appointment API", () => {
  let app: INestApplication;
  let db: TestDatabase;

  beforeAll(async () => {
    db = await TestDatabase.create();
    app = await createTestApp(db);
  });

  it("should book appointment successfully", async () => {
    const response = await request(app.getHttpServer())
      .post("/api/appointments")
      .set("Authorization", `Bearer ${doctorToken}`)
      .send({
        patientId: "patient-123",
        doctorId: "doctor-456",
        scheduledTime: "2025-10-15T10:00:00Z",
      });

    expect(response.status).toBe(201);
    expect(response.body.data.status).toBe("scheduled");
  });
});
```

### End-to-End Testing

**Tools**: Cypress, Playwright

**Focus Areas**:

- Critical user journeys
- Multi-step workflows
- Cross-browser compatibility
- Mobile responsiveness

**Test Scenarios**:

1. Patient registration and first consultation
2. Doctor conducting consultation with AI assistance
3. Facilitator booking appointment for patient
4. Complete consultation flow from symptom check to prescription
5. Multi-lingual interface switching

**Example E2E Test**:

```typescript
describe("Complete Consultation Flow", () => {
  it("should complete full consultation journey", () => {
    // Facilitator logs in
    cy.login("facilitator@test.com", "password");

    // Register new patient
    cy.get('[data-testid="register-patient"]').click();
    cy.fillPatientForm({
      name: "Test Patient",
      age: 35,
      gender: "male",
    });

    // Start symptom checker
    cy.get('[data-testid="symptom-checker"]').click();
    cy.answerSymptomQuestions(["fever", "cough"]);

    // Book appointment
    cy.get('[data-testid="book-appointment"]').click();
    cy.selectDoctor("Dr. Smith - General Physician");
    cy.selectTimeSlot("10:00 AM");

    // Verify appointment created
    cy.contains("Appointment scheduled successfully");
  });
});
```

### Performance Testing

**Tools**: k6, Artillery

**Metrics**:

- Response time < 2s for 95th percentile
- Throughput: 1000 requests/second
- Concurrent users: 10,000+
- Video call latency < 500ms

**Load Test Scenario**:

```javascript
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "2m", target: 100 },
    { duration: "5m", target: 1000 },
    { duration: "2m", target: 0 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<2000"],
    http_req_failed: ["rate<0.01"],
  },
};

export default function () {
  const response = http.get("https://api.aarogya.com/health");
  check(response, {
    "status is 200": (r) => r.status === 200,
    "response time < 2s": (r) => r.timings.duration < 2000,
  });
  sleep(1);
}
```

### Security Testing

**Tools**: OWASP ZAP, Burp Suite, npm audit

**Focus Areas**:

- SQL injection prevention
- XSS protection
- CSRF protection
- Authentication bypass attempts
- Authorization vulnerabilities
- Dependency vulnerabilities

**Automated Security Scans**:

- Run on every PR
- Weekly full security audit
- Dependency vulnerability scanning

## Deployment Architecture

### Kubernetes Cluster Setup

```yaml
# Namespace structure
namespaces:
  - aarogya-prod
  - aarogya-staging
  - aarogya-dev

# Node pools
node_pools:
  - name: general
    machine_type: n2-standard-4
    min_nodes: 3
    max_nodes: 10

  - name: webrtc
    machine_type: c2-standard-8
    min_nodes: 2
    max_nodes: 5

  - name: ai-workload
    machine_type: n2-highmem-8
    min_nodes: 1
    max_nodes: 3
```

### Service Deployment

Each microservice is deployed as a Kubernetes Deployment with:

- Horizontal Pod Autoscaler (HPA)
- Resource limits and requests
- Health checks (liveness and readiness probes)
- ConfigMaps for configuration
- Secrets for sensitive data

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: consultation-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: consultation-service
  template:
    metadata:
      labels:
        app: consultation-service
    spec:
      containers:
        - name: consultation-service
          image: aarogya/consultation-service:latest
          resources:
            requests:
              memory: "512Mi"
              cpu: "500m"
            limits:
              memory: "1Gi"
              cpu: "1000m"
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /ready
              port: 3000
            initialDelaySeconds: 5
            periodSeconds: 5
```

### CI/CD Pipeline

```
┌──────────────┐
│  Git Push    │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ GitHub       │
│ Actions      │
│ - Lint       │
│ - Test       │
│ - Build      │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Build Docker │
│ Image        │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Push to ECR  │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ ArgoCD       │
│ Sync         │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Deploy to    │
│ Kubernetes   │
└──────────────┘
```

### Monitoring and Observability

**Metrics**: Prometheus + Grafana

- Service health metrics
- API response times
- Database query performance
- WebRTC connection quality
- AI service latency

**Logging**: ELK Stack

- Centralized log aggregation
- Log correlation with request IDs
- Error tracking and alerting

**Tracing**: Jaeger

- Distributed tracing across microservices
- Performance bottleneck identification

**Alerting**: PagerDuty

- Critical system alerts
- On-call rotation
- Incident management

### Disaster Recovery

**Backup Strategy**:

- Database: Daily automated backups with 30-day retention
- Object Storage: Cross-region replication
- Configuration: Version controlled in Git

**Recovery Time Objective (RTO)**: 4 hours
**Recovery Point Objective (RPO)**: 1 hour

**Disaster Recovery Plan**:

1. Automated failover to secondary region
2. Database restoration from latest backup
3. Service redeployment in DR region
4. DNS update to point to DR region

This comprehensive design provides a solid foundation for building Aarogya Connect as a scalable, secure, and accessible digital health platform.
