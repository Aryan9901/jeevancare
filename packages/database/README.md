# Aarogya Connect Database Package

This package contains all database configurations, schemas, migrations, and utilities for the Aarogya Connect platform.

## Databases

- **PostgreSQL**: Relational data (users, appointments, prescriptions)
- **MongoDB**: Document storage (health records, consultation details)
- **Redis**: Caching and session management

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy environment variables:
```bash
cp .env.example .env
```

3. Start databases using Docker:
```bash
cd ../.. && npm run docker:dev
```

4. Generate Prisma client:
```bash
npm run prisma:generate
```

5. Run migrations:
```bash
npm run prisma:migrate
```

6. Seed the database:
```bash
npm run prisma:seed
```

## Scripts

### Prisma Commands
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations (development)
- `npm run prisma:migrate:prod` - Deploy migrations to production
- `npm run prisma:studio` - Open Prisma Studio GUI
- `npm run prisma:seed` - Seed database with sample data

### Backup & Restore
- `npm run db:backup` - Create database backups
- `npm run db:restore` - Restore from latest backup

### Development
- `npm run build` - Build TypeScript
- `npm run dev` - Watch mode for development

## Database Schema

### PostgreSQL Tables

#### User Management
- `users` - User accounts and authentication
- `user_profiles` - User profile information
- `doctor_profiles` - Doctor-specific data
- `facilitator_profiles` - Facilitator-specific data
- `nodal_centers` - Rural health center information

#### Scheduling
- `doctor_availability` - Doctor working hours
- `appointments` - Scheduled appointments

#### Consultations
- `consultations` - Video consultation sessions
- `consultation_notes` - Clinical notes and diagnoses

#### Prescriptions
- `prescriptions` - E-prescriptions
- `prescription_items` - Individual medications
- `drugs` - Drug database

### MongoDB Collections

- `health_records` - Patient health records and documents
- `consultation_details` - Detailed consultation data with AI insights
- `symptom_checker_sessions` - Symptom checker conversation history

## Usage

### PostgreSQL (Prisma)

```typescript
import { getPrismaClient } from '@aarogya/database';

const prisma = getPrismaClient();

// Query users
const users = await prisma.user.findMany({
  where: { role: 'doctor' },
  include: { doctorProfile: true }
});
```

### MongoDB (Mongoose)

```typescript
import { connectMongoDB, HealthRecord } from '@aarogya/database';

await connectMongoDB();

// Create health record
const record = await HealthRecord.create({
  patientId: 'patient-123',
  recordType: 'lab_report',
  title: 'Blood Test Results',
  date: new Date()
});
```

### Redis

```typescript
import { RedisCache } from '@aarogya/database';

const cache = new RedisCache();

// Set cache
await cache.set('user:123', { name: 'John' }, 3600);

// Get cache
const user = await cache.get('user:123');
```

## Migrations

Create a new migration:
```bash
npx prisma migrate dev --name migration_name
```

Apply migrations to production:
```bash
npx prisma migrate deploy
```

## Backup Strategy

- Automated daily backups
- 30-day retention policy
- Separate backups for PostgreSQL and MongoDB
- Stored in `./backups` directory

## Security

- All passwords are hashed using bcrypt
- Database connections use SSL in production
- Sensitive data encrypted at rest
- Audit logs for data access

## Default Credentials (Development Only)

**Admin User:**
- Email: admin@aarogya.com
- Password: Password123!

**Doctor:**
- Email: dr.sharma@aarogya.com
- Password: Password123!

**Facilitator:**
- Email: facilitator@aarogya.com
- Password: Password123!

**Patient:**
- Email: patient1@example.com
- Password: Password123!

⚠️ **Change these credentials in production!**
