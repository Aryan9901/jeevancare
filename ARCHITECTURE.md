# Aarogya Connect - Architecture Overview

## Monorepo Structure

This project uses a monorepo architecture managed by Turborepo, with workspaces for better code organization and sharing.

### Directory Structure

```
aarogya-connect/
│
├── apps/                           # Application packages
│   ├── patient-portal/             # Patient-facing Next.js app (port 3001)
│   ├── doctor-portal/              # Doctor-facing Next.js app (port 3002)
│   ├── facilitator-portal/         # Facilitator Next.js app (port 3003)
│   ├── user-service/               # Authentication & user management (port 3000)
│   ├── consultation-service/       # Consultation management (TBD)
│   ├── ai-service/                 # AI/ML services (TBD)
│   ├── health-record-service/      # Health records management (TBD)
│   ├── schedule-service/           # Appointment scheduling (TBD)
│   ├── prescription-service/       # E-prescription management (TBD)
│   └── webrtc-signaling/           # WebRTC signaling server (TBD)
│
├── packages/                       # Shared packages
│   ├── shared/                     # Common types, constants, utilities
│   ├── ui-components/              # Shared React components (TBD)
│   ├── database/                   # Database schemas and migrations (TBD)
│   └── config/                     # Shared configurations (TBD)
│
├── docker/                         # Docker-related files
│   └── init-scripts/               # Database initialization scripts
│
├── .kiro/                          # Kiro IDE specifications
│   └── specs/
│       └── aarogya-connect/
│
├── docker-compose.yml              # Local development environment
├── turbo.json                      # Turborepo configuration
├── package.json                    # Root package.json with workspaces
├── tsconfig.json                   # Base TypeScript configuration
├── .eslintrc.json                  # ESLint configuration
├── .prettierrc.json                # Prettier configuration
└── README.md                       # Project documentation
```

## Technology Stack

### Frontend Applications
- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand / React Context
- **Forms**: React Hook Form + Zod
- **UI Components**: Radix UI / shadcn/ui

### Backend Services
- **Runtime**: Node.js 20+ LTS
- **Framework**: NestJS (microservices)
- **Language**: TypeScript
- **API**: RESTful + GraphQL
- **Real-time**: Socket.io

### Databases
- **PostgreSQL 15+**: User data, appointments, prescriptions
- **MongoDB 7+**: Health records, consultation notes
- **Redis 7+**: Caching, sessions, rate limiting
- **Elasticsearch 8+**: Search functionality

### Infrastructure
- **Monorepo**: Turborepo
- **Containerization**: Docker
- **Orchestration**: Kubernetes (production)
- **CI/CD**: GitHub Actions + ArgoCD
- **Monitoring**: Prometheus + Grafana
- **Logging**: ELK Stack

## Service Communication

### API Gateway Pattern
All external requests go through an API Gateway (Kong/AWS API Gateway) which handles:
- Authentication
- Rate limiting
- Request routing
- Load balancing

### Inter-Service Communication
- **Synchronous**: REST APIs for request-response patterns
- **Asynchronous**: Message queues (RabbitMQ/Kafka) for event-driven patterns
- **Real-time**: WebSocket for video consultations and chat

## Development Workflow

### 1. Local Development
```bash
# Start infrastructure
npm run docker:dev

# Start all services
npm run dev
```

### 2. Building
```bash
# Build all packages and apps
npm run build

# Build specific workspace
npm run build --workspace=@aarogya/user-service
```

### 3. Testing
```bash
# Run all tests
npm run test

# Run tests for specific workspace
npm run test --workspace=@aarogya/shared
```

### 4. Code Quality
```bash
# Lint
npm run lint

# Format
npm run format

# Type check
npm run type-check
```

## Deployment Architecture

### Development Environment
- Local Docker Compose setup
- Hot reloading enabled
- Debug logging

### Staging Environment
- Kubernetes cluster
- Automated deployment on merge to `develop`
- Integration testing

### Production Environment
- Multi-region Kubernetes clusters
- Blue-green deployment
- Auto-scaling enabled
- Comprehensive monitoring

## Security Considerations

1. **Authentication**: JWT with refresh tokens
2. **Authorization**: Role-based access control (RBAC)
3. **Data Encryption**: TLS 1.3 in transit, AES-256 at rest
4. **API Security**: Rate limiting, CORS, input validation
5. **Secrets Management**: AWS Secrets Manager / HashiCorp Vault
6. **Compliance**: HIPAA-compliant data handling

## Scalability Strategy

1. **Horizontal Scaling**: Kubernetes HPA for auto-scaling
2. **Database Scaling**: Read replicas, connection pooling
3. **Caching**: Redis for frequently accessed data
4. **CDN**: CloudFront for static assets
5. **Load Balancing**: Application Load Balancer

## Monitoring and Observability

1. **Metrics**: Prometheus for metrics collection
2. **Visualization**: Grafana dashboards
3. **Logging**: Centralized logging with ELK Stack
4. **Tracing**: Distributed tracing with Jaeger
5. **Alerting**: PagerDuty for critical alerts

## Future Enhancements

1. **Mobile Apps**: React Native for iOS and Android
2. **Offline Support**: Progressive Web App capabilities
3. **AI/ML Pipeline**: Custom model training and deployment
4. **Analytics**: Advanced reporting and insights
5. **Integration**: Third-party EHR systems

## Contributing

See [README.md](./README.md) for contribution guidelines.

## References

- [Design Document](./.kiro/specs/aarogya-connect/design.md)
- [Requirements Document](./.kiro/specs/aarogya-connect/requirements.md)
- [Implementation Tasks](./.kiro/specs/aarogya-connect/tasks.md)
