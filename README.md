# Aarogya Connect

Digital health platform connecting rural populations with urban specialist doctors through AI-powered telemedicine.

## Project Structure

```
aarogya-connect/
├── apps/
│   ├── patient-portal/        # Next.js patient-facing application (Port 3001)
│   ├── doctor-portal/         # Next.js doctor dashboard (Port 3002)
│   ├── facilitator-portal/    # Next.js facilitator interface (Port 3003)
│   ├── user-service/          # User authentication and management (Port 3000)
│   ├── schedule-service/      # Appointment scheduling service
│   └── ai-service/            # AI-powered features service
├── packages/
│   ├── database/              # Prisma ORM schema and migrations
│   └── shared/                # Shared types, constants, and utilities
├── docker/
│   └── init-scripts/          # Database initialization scripts
├── .kiro/                     # Kiro specs and configuration
├── docker-compose.yml         # Local development environment
└── turbo.json                 # Turborepo configuration
```

## Prerequisites

- Node.js >= 20.0.0
- pnpm >= 10.0.0 (or npm >= 10.0.0)
- Docker and Docker Compose (for local development)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Copy the example environment files:

**Windows:**

```bash
copy .env.example .env
copy apps\user-service\.env.example apps\user-service\.env
copy apps\patient-portal\.env.example apps\patient-portal\.env
copy apps\doctor-portal\.env.example apps\doctor-portal\.env
```

**Linux/Mac:**

```bash
cp .env.example .env
cp apps/user-service/.env.example apps/user-service/.env
cp apps/patient-portal/.env.example apps/patient-portal/.env
cp apps/doctor-portal/.env.example apps/doctor-portal/.env
```

The default values work with the Docker setup.

### 3. Start Docker Services

Start PostgreSQL, MongoDB, Redis, and Elasticsearch:

```bash
npm run docker:dev
```

Wait about 30 seconds for all services to be healthy. Verify:

```bash
docker ps
```

You should see 4 running containers:

- aarogya-postgres
- aarogya-mongodb
- aarogya-redis
- aarogya-elasticsearch

### 4. Set Up Database

Navigate to the database package and initialize:

**Windows:**

```bash
cd packages\database
npx prisma generate
npx prisma migrate dev --name init
cd ..\..
```

**Linux/Mac:**

```bash
cd packages/database
npx prisma generate
npx prisma migrate dev --name init
cd ../..
```

### 5. Start Development Servers

Start all services in development mode:

```bash
npm run dev
```

This will start:

- **User Service**: http://localhost:3000
- **Patient Portal**: http://localhost:3001
- **Doctor Portal**: http://localhost:3002
- **Facilitator Portal**: http://localhost:3003 (if implemented)

### 6. Verify Installation

Check User Service health:

```bash
curl http://localhost:3000/health
```

Expected response: `{"status":"ok","service":"user-service"}`

Open Patient Portal: http://localhost:3001
Open Doctor Portal: http://localhost:3002

## Available Scripts

### Root Level

- `npm run dev` - Start all services in development mode
- `npm run build` - Build all packages and apps
- `npm run test` - Run tests across all packages
- `npm run lint` - Lint all packages
- `npm run format` - Format code with Prettier
- `npm run type-check` - Type check all TypeScript code
- `npm run docker:dev` - Start Docker services
- `npm run docker:down` - Stop Docker services
- `npm run docker:logs` - View Docker logs

### Individual Services

Navigate to specific app/package directory and run:

- `npm run dev` - Start in development mode
- `npm run build` - Build the service
- `npm run test` - Run tests
- `npm run lint` - Lint code

## Current Implementation Status

### ✅ Completed Features (23% - Tasks 1-13)

**Backend Services:**

- User Service (Port 3000) - Authentication, RBAC, MFA, profiles
- Doctor availability scheduling
- Appointment booking system

**Frontend Applications:**

- Patient Portal (Port 3001) - Landing page, auth, multi-lingual
- Doctor Portal (Port 3002) - Dashboard, appointments, consultations

**Infrastructure:**

- PostgreSQL with Prisma ORM
- MongoDB, Redis, Elasticsearch
- Docker Compose setup
- Turborepo monorepo

### 🚧 Pending Features

- AI-powered symptom checker
- Video consultation (WebRTC)
- Gemini AI assistant
- Health records management
- E-prescription system
- Patient chatbot
- Analytics dashboard

See [CURRENT_STATUS.md](./CURRENT_STATUS.md) for detailed progress.

## Technology Stack

### Frontend

- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- React 18
- i18next (multi-lingual support)

### Backend

- Node.js 20+
- TypeScript
- Express
- Prisma ORM

### Databases

- PostgreSQL 15+ (relational data)
- MongoDB 7+ (documents)
- Redis 7+ (cache)
- Elasticsearch 8+ (search)

### Infrastructure

- Docker & Docker Compose
- Turborepo (monorepo management)
- pnpm workspaces

## Development Workflow

1. Create a feature branch from `main`
2. Make your changes
3. Run tests: `npm run test`
4. Run linting: `npm run lint`
5. Format code: `npm run format`
6. Type check: `npm run type-check`
7. Commit and push
8. Create a pull request

## Code Quality

- **TypeScript**: Strict mode enabled
- **ESLint**: Enforced code standards
- **Prettier**: Consistent code formatting
- **Jest**: Unit and integration testing
- **Coverage**: Minimum 80% required

## Available API Endpoints

### Authentication (User Service - Port 3000)

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### User Profile

- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Multi-Factor Authentication

- `POST /api/users/mfa/enable` - Enable MFA
- `POST /api/users/mfa/verify` - Verify MFA token
- `POST /api/users/mfa/disable` - Disable MFA

### Doctor Profiles

- `POST /api/doctors/profile` - Create doctor profile
- `GET /api/doctors/profile/:userId` - Get doctor profile
- `PUT /api/doctors/profile/:userId` - Update doctor profile
- `GET /api/doctors` - List all doctors (with filters)

### Doctor Availability

- `POST /api/doctors/:doctorId/availability` - Set availability
- `GET /api/doctors/:doctorId/availability` - Get availability
- `PUT /api/doctors/:doctorId/availability/:id` - Update availability
- `DELETE /api/doctors/:doctorId/availability/:id` - Delete availability
- `GET /api/doctors/:doctorId/available-slots` - Get available time slots

### Appointments

- `POST /api/appointments` - Book appointment
- `GET /api/appointments/:id` - Get appointment details
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment
- `GET /api/appointments/doctor/:doctorId` - Get doctor's appointments
- `GET /api/appointments/patient/:patientId` - Get patient's appointments

See [STARTUP_GUIDE.md](./STARTUP_GUIDE.md) for API testing examples.

## Docker Services

The `docker-compose.yml` provides:

- **PostgreSQL** (port 5432): Main relational database
- **MongoDB** (port 27017): Document storage
- **Redis** (port 6379): Caching and sessions
- **Elasticsearch** (port 9200): Search functionality

Access credentials are in `.env.example`.

## Adding New Services

### Backend Service

1. Create new directory in `apps/`:

```bash
mkdir -p apps/new-service
```

2. Copy structure from existing service
3. Update `package.json` with service name
4. Add to workspace in root `package.json`

### Frontend App

1. Create new Next.js app in `apps/`:

```bash
mkdir -p apps/new-portal
```

2. Follow patient-portal structure
3. Configure Tailwind CSS
4. Add to workspace

### Shared Package

1. Create in `packages/`:

```bash
mkdir -p packages/new-package
```

2. Add `package.json` and `tsconfig.json`
3. Export from `src/index.ts`

## Troubleshooting

### Docker Issues

If services fail to start:

```bash
npm run docker:down
docker volume prune
npm run docker:dev
```

### Port Conflicts

Check if ports are already in use:

```bash
# Windows
netstat -ano | findstr :3000

# Kill process if needed
taskkill /PID <PID> /F
```

### Build Errors

Clean and rebuild:

**Windows:**

```bash
npm run clean
rd /s /q node_modules
npm install
npm run build
```

**Linux/Mac:**

```bash
npm run clean
rm -rf node_modules
npm install
npm run build
```

### Database Connection Errors

1. Ensure Docker services are running: `docker ps`
2. Check PostgreSQL: `docker exec -it aarogya-postgres psql -U aarogya -d aarogya_connect`
3. Verify DATABASE_URL in `.env` files matches Docker configuration

### Prisma Client Not Generated

```bash
cd packages/database
npx prisma generate
cd ../..
```

## Database Management

### Prisma Studio (GUI)

```bash
cd packages/database
npm run prisma:studio
```

Opens at http://localhost:5555

### Create Migration

```bash
cd packages/database
npx prisma migrate dev --name your_migration_name
```

### Reset Database

```bash
cd packages/database
npx prisma migrate reset
```

### Access Databases Directly

**PostgreSQL:**

```bash
docker exec -it aarogya-postgres psql -U aarogya -d aarogya_connect
```

**MongoDB:**

```bash
docker exec -it aarogya-mongodb mongosh -u aarogya -p aarogya_dev_password
```

**Redis:**

```bash
docker exec -it aarogya-redis redis-cli
```

## Contributing

1. Follow the existing code style
2. Write tests for new features
3. Update documentation
4. Ensure all checks pass before PR

See [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed guidelines.

## Additional Resources

- [Quick Start Guide](./QUICKSTART.md) - Get running in 5 minutes
- [Startup Guide](./STARTUP_GUIDE.md) - Detailed setup and API testing
- [Architecture Documentation](./ARCHITECTURE.md) - System design
- [Current Status](./CURRENT_STATUS.md) - Implementation progress
- [Design Document](./.kiro/specs/aarogya-connect/design.md) - Feature specifications
- [Requirements](./.kiro/specs/aarogya-connect/requirements.md) - Project requirements
- [Task List](./.kiro/specs/aarogya-connect/tasks.md) - Development tasks

## License

Proprietary - Aarogya Connect Platform

## Support

For issues and questions:

1. Check [STARTUP_GUIDE.md](./STARTUP_GUIDE.md) troubleshooting section
2. Review Docker logs: `npm run docker:logs`
3. Verify environment variables are set correctly
4. Contact the development team
