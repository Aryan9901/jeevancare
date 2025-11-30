# Aarogya Connect - Startup Guide

This guide will help you run the completed portions of the Aarogya Connect application.

## ✅ What's Currently Implemented

Based on the completed tasks (1-13), the following features are ready:

### Backend Services

- ✅ User Service (Port 3000)
  - User registration and authentication
  - JWT-based authentication with refresh tokens
  - Role-based access control (Patient, Doctor, Facilitator)
  - Multi-factor authentication (MFA)
  - Password reset functionality
  - Doctor profile management
  - Doctor availability management
  - Appointment scheduling

### Frontend Applications

- ✅ Patient Portal (Port 3001)
  - Landing page
  - Authentication UI (login/register)
  - Multi-lingual support
- ✅ Doctor Portal (Port 3002)
  - Dashboard with statistics
  - Today's appointments widget
  - Pending consultations list
  - Recent activity feed
  - Appointment scheduling UI

### Infrastructure

- ✅ PostgreSQL database with Prisma ORM
- ✅ MongoDB for document storage
- ✅ Redis for caching and sessions
- ✅ Docker Compose setup

## 🚀 Quick Start (5 Steps)

### Step 1: Install Dependencies

```bash
npm install
```

This will install all dependencies for all workspaces.

### Step 2: Set Up Environment Variables

Create environment files from examples:

```bash
# Root environment
copy .env.example .env

# User service environment
copy apps\user-service\.env.example apps\user-service\.env

# Patient portal environment (if exists)
copy apps\patient-portal\.env.example apps\patient-portal\.env

# Doctor portal environment (if exists)
copy apps\doctor-portal\.env.example apps\doctor-portal\.env
```

**Important:** Edit the `.env` files if you need to change default values.

### Step 3: Start Docker Services

Start the database containers:

```bash
npm run docker:dev
```

This starts:

- PostgreSQL on port 5432
- MongoDB on port 27017
- Redis on port 6379
- Elasticsearch on port 9200

Wait about 30 seconds for all services to be healthy.

### Step 4: Set Up Database

Navigate to the database package and set up the schema:

```bash
cd packages\database
npx prisma generate
npx prisma migrate dev --name init
```

If prompted to reset the database, type `yes`.

Optionally, seed the database with sample data:

```bash
npm run prisma:seed
```

Return to root:

```bash
cd ..\..
```

### Step 5: Start Development Servers

Start all services:

```bash
npm run dev
```

This will start:

- **User Service**: http://localhost:3000
- **Patient Portal**: http://localhost:3001
- **Doctor Portal**: http://localhost:3002

## 🧪 Verify Everything is Working

### 1. Check User Service Health

Open your browser or use curl:

```bash
curl http://localhost:3000/health
```

Expected response:

```json
{ "status": "ok", "service": "user-service" }
```

### 2. Check Patient Portal

Open http://localhost:3001 in your browser. You should see the landing page.

### 3. Check Doctor Portal

Open http://localhost:3002 in your browser. You should see the doctor portal.

### 4. Check Docker Services

```bash
docker ps
```

You should see 4 running containers:

- aarogya-postgres
- aarogya-mongodb
- aarogya-redis
- aarogya-elasticsearch

## 📋 Available API Endpoints

### Authentication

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

## 🧪 Testing the API

### Example: Register a User

```bash
curl -X POST http://localhost:3000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"doctor@example.com\",\"password\":\"Test@1234\",\"role\":\"doctor\",\"firstName\":\"John\",\"lastName\":\"Doe\"}"
```

### Example: Login

```bash
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"doctor@example.com\",\"password\":\"Test@1234\"}"
```

Save the `accessToken` from the response for authenticated requests.

### Example: Get Profile (Authenticated)

```bash
curl http://localhost:3000/api/users/profile ^
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 🛠️ Development Commands

### Run Specific Service

```bash
# User service only
cd apps\user-service
npm run dev

# Patient portal only
cd apps\patient-portal
npm run dev

# Doctor portal only
cd apps\doctor-portal
npm run dev
```

### View Docker Logs

```bash
npm run docker:logs
```

### Stop Docker Services

```bash
npm run docker:down
```

### Run Tests

```bash
# All tests
npm run test

# Specific service
cd apps\user-service
npm run test
```

### Lint Code

```bash
npm run lint
```

### Format Code

```bash
npm run format
```

### Type Check

```bash
npm run type-check
```

### Database Management

```bash
cd packages\database

# Open Prisma Studio (Database GUI)
npm run prisma:studio

# Create new migration
npx prisma migrate dev --name your_migration_name

# Reset database
npx prisma migrate reset
```

## 🐛 Troubleshooting

### Port Already in Use

If you see "port already in use" errors:

**For User Service (Port 3000):**

```bash
# Find process
netstat -ano | findstr :3000

# Kill process (replace PID)
taskkill /PID <PID> /F
```

**For Patient Portal (Port 3001):**

```bash
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

**For Doctor Portal (Port 3002):**

```bash
netstat -ano | findstr :3002
taskkill /PID <PID> /F
```

### Docker Services Not Starting

```bash
# Stop all services
npm run docker:down

# Remove volumes
docker volume prune -f

# Start again
npm run docker:dev
```

### Database Connection Errors

1. Make sure Docker services are running:

   ```bash
   docker ps
   ```

2. Check if PostgreSQL is accessible:

   ```bash
   docker exec -it aarogya-postgres psql -U aarogya -d aarogya_connect
   ```

3. Verify DATABASE_URL in `.env` files matches Docker configuration

### Module Not Found Errors

```bash
# Clean install
rd /s /q node_modules
npm install
```

### Prisma Client Not Generated

```bash
cd packages\database
npx prisma generate
cd ..\..
```

## 📊 Database Access

### PostgreSQL (via Docker)

```bash
docker exec -it aarogya-postgres psql -U aarogya -d aarogya_connect
```

### MongoDB (via Docker)

```bash
docker exec -it aarogya-mongodb mongosh -u aarogya -p aarogya_dev_password
```

### Redis (via Docker)

```bash
docker exec -it aarogya-redis redis-cli
```

### Prisma Studio (GUI)

```bash
cd packages\database
npm run prisma:studio
```

Opens at http://localhost:5555

## 🎯 What to Test

### 1. User Registration & Authentication

- Register as a doctor, patient, and facilitator
- Login with different roles
- Test password reset flow
- Enable and verify MFA

### 2. Doctor Profile Management

- Create doctor profile with specialization
- Update qualifications and experience
- Set consultation fees

### 3. Doctor Availability

- Set weekly availability schedule
- Define time slots
- View available slots

### 4. Appointment Booking

- Book appointments for patients
- View doctor's schedule
- Cancel/reschedule appointments

### 5. Doctor Dashboard

- View today's appointments
- Check pending consultations
- Review recent activity
- Monitor statistics

## 📁 Project Structure

```
aarogya-connect/
├── apps/
│   ├── user-service/          # Backend API (Port 3000)
│   ├── patient-portal/        # Patient UI (Port 3001)
│   ├── doctor-portal/         # Doctor UI (Port 3002)
│   └── facilitator-portal/    # Facilitator UI (Port 3003)
├── packages/
│   ├── database/              # Prisma schema & migrations
│   └── shared/                # Shared types & utilities
└── docker/                    # Docker configurations
```

## 🔜 What's Next

The following features are pending implementation (Tasks 14+):

- AI-powered symptom checker
- Video consultation with WebRTC
- Gemini AI assistant for doctors
- Health records management
- E-prescription generation
- Patient chatbot
- Analytics dashboard

## 📚 Additional Resources

- [Architecture Documentation](./ARCHITECTURE.md)
- [Design Document](./.kiro/specs/aarogya-connect/design.md)
- [Requirements](./.kiro/specs/aarogya-connect/requirements.md)
- [Task List](./.kiro/specs/aarogya-connect/tasks.md)
- [Contributing Guide](./CONTRIBUTING.md)

## 🆘 Getting Help

If you encounter issues:

1. Check this troubleshooting section
2. Review the logs: `npm run docker:logs`
3. Check individual service logs in the terminal
4. Verify all environment variables are set correctly
5. Ensure Docker services are healthy: `docker ps`

## ✅ Success Checklist

- [ ] Dependencies installed
- [ ] Environment files created
- [ ] Docker services running
- [ ] Database migrated
- [ ] User service responding at :3000
- [ ] Patient portal loading at :3001
- [ ] Doctor portal loading at :3002
- [ ] Can register and login users
- [ ] Can create doctor profiles
- [ ] Can set doctor availability
- [ ] Can book appointments

Happy coding! 🚀
