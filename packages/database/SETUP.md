# Database Setup Guide

This guide walks you through setting up all databases for Aarogya Connect.

## Prerequisites

- Docker and Docker Compose installed
- Node.js 20+ installed
- pnpm package manager (recommended) or npm

## Quick Start

### 1. Start Database Containers

From the project root:

```bash
npm run docker:dev
```

This starts:
- PostgreSQL on port 5432
- MongoDB on port 27017
- Redis on port 6379
- Elasticsearch on port 9200

### 2. Verify Containers are Running

```bash
docker ps
```

You should see containers:
- `aarogya-postgres`
- `aarogya-mongodb`
- `aarogya-redis`
- `aarogya-elasticsearch`

### 3. Install Dependencies

From project root:

```bash
pnpm install
# or
npm install
```

### 4. Generate Prisma Client

```bash
cd packages/database
npx prisma generate
```

### 5. Run Database Migrations

```bash
npx prisma migrate dev --name init
```

This creates all PostgreSQL tables based on the schema.

### 6. Seed the Database (Optional)

```bash
npm run prisma:seed
```

This populates the database with:
- Admin user
- 3 sample doctors
- 1 facilitator
- 2 patients
- 1 nodal center
- 10 common drugs
- Doctor availability schedules

## Manual Setup Steps

### PostgreSQL Setup

1. **Connect to PostgreSQL:**
```bash
docker exec -it aarogya-postgres psql -U aarogya -d aarogya_connect
```

2. **Verify tables:**
```sql
\dt
```

3. **Check data:**
```sql
SELECT * FROM users;
```

### MongoDB Setup

1. **Connect to MongoDB:**
```bash
docker exec -it aarogya-mongodb mongosh -u aarogya -p aarogya_dev_password --authenticationDatabase admin
```

2. **Switch to database:**
```javascript
use aarogya_connect
```

3. **List collections:**
```javascript
show collections
```

4. **Verify indexes:**
```javascript
db.health_records.getIndexes()
```

### Redis Setup

1. **Connect to Redis:**
```bash
docker exec -it aarogya-redis redis-cli
```

2. **Test connection:**
```
PING
```

3. **Check keys:**
```
KEYS *
```

## Database Schemas

### PostgreSQL Tables

#### Core Tables
- `users` - User accounts (patients, doctors, facilitators, admins)
- `user_profiles` - Extended user information
- `doctor_profiles` - Doctor-specific data
- `facilitator_profiles` - Facilitator-specific data
- `nodal_centers` - Rural health centers

#### Scheduling Tables
- `doctor_availability` - Doctor working hours and time slots
- `appointments` - Scheduled appointments

#### Consultation Tables
- `consultations` - Video consultation sessions
- `consultation_notes` - Clinical notes and diagnoses

#### Prescription Tables
- `prescriptions` - E-prescriptions
- `prescription_items` - Individual medications in prescriptions
- `drugs` - Drug database

### MongoDB Collections

- `health_records` - Patient health records and medical documents
- `consultation_details` - Detailed consultation data with AI insights
- `symptom_checker_sessions` - Symptom checker conversation history

### Redis Keys

Redis is used for:
- Session management (`session:*`)
- Caching (`cache:*`)
- Rate limiting (`ratelimit:*`)
- Real-time data (`realtime:*`)

## Common Operations

### View Database in GUI

**Prisma Studio (PostgreSQL):**
```bash
cd packages/database
npx prisma studio
```

Opens at http://localhost:5555

**MongoDB Compass:**
- Connection string: `mongodb://aarogya:aarogya_dev_password@localhost:27017/?authSource=admin`

**Redis Commander:**
```bash
docker run --rm --name redis-commander -d \
  --env REDIS_HOSTS=local:host.docker.internal:6379 \
  -p 8081:8081 \
  rediscommander/redis-commander:latest
```

Opens at http://localhost:8081

### Create a New Migration

```bash
cd packages/database
npx prisma migrate dev --name your_migration_name
```

### Reset Database (Development Only)

```bash
npx prisma migrate reset
```

This will:
1. Drop the database
2. Create a new database
3. Apply all migrations
4. Run seed script

### Backup Databases

```bash
cd packages/database
npm run db:backup
```

Backups are stored in `packages/database/backups/`

### Restore from Backup

```bash
cd packages/database
npm run db:restore
```

This will restore from the latest backup.

## Troubleshooting

### PostgreSQL Connection Issues

**Error: Connection refused**
```bash
# Check if container is running
docker ps | grep postgres

# Check logs
docker logs aarogya-postgres

# Restart container
docker restart aarogya-postgres
```

**Error: Password authentication failed**
- Verify credentials in `.env` match `docker-compose.yml`
- Try removing the volume and recreating:
```bash
docker-compose down -v
docker-compose up -d
```

### MongoDB Connection Issues

**Error: Authentication failed**
```bash
# Check MongoDB logs
docker logs aarogya-mongodb

# Verify credentials
docker exec -it aarogya-mongodb mongosh --eval "db.adminCommand('listDatabases')" -u aarogya -p aarogya_dev_password --authenticationDatabase admin
```

### Redis Connection Issues

**Error: Could not connect to Redis**
```bash
# Check if Redis is running
docker exec aarogya-redis redis-cli ping

# Should return: PONG
```

### Prisma Issues

**Error: Prisma Client not generated**
```bash
cd packages/database
npx prisma generate
```

**Error: Migration failed**
```bash
# Check migration status
npx prisma migrate status

# Resolve migration issues
npx prisma migrate resolve --applied <migration_name>
```

## Environment Variables

Create a `.env` file in `packages/database/`:

```env
DATABASE_URL="postgresql://aarogya:aarogya_dev_password@localhost:5432/aarogya_connect?schema=public"
MONGODB_URI="mongodb://aarogya:aarogya_dev_password@localhost:27017/aarogya_connect?authSource=admin"
REDIS_HOST=localhost
REDIS_PORT=6379
```

## Production Considerations

### Security
- Change all default passwords
- Use strong passwords (min 16 characters)
- Enable SSL/TLS for all connections
- Restrict network access
- Enable audit logging

### Performance
- Configure connection pooling
- Set up read replicas
- Enable query caching
- Monitor slow queries
- Set up proper indexes

### Backup Strategy
- Automated daily backups
- Store backups in separate location
- Test restore procedures regularly
- Implement point-in-time recovery
- 30-day retention policy

### Monitoring
- Set up database monitoring
- Configure alerts for:
  - High CPU usage
  - Low disk space
  - Connection pool exhaustion
  - Slow queries
  - Failed connections

## Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Redis Documentation](https://redis.io/documentation)
