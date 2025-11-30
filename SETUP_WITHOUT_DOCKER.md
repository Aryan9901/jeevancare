# Running Aarogya Connect Without Docker

If you don't have Docker installed, you have two options:

## Option 1: Install Docker (Recommended)

### Install Docker Desktop for Windows

1. **Download Docker Desktop:**
   - Go to https://www.docker.com/products/docker-desktop/
   - Download Docker Desktop for Windows
   - Run the installer

2. **After Installation:**
   - Start Docker Desktop
   - Wait for it to fully start (whale icon in system tray)
   - Open PowerShell and verify: `docker --version`

3. **Then run the quick start:**
   ```bash
   node scripts/quick-start.js
   ```

## Option 2: Install Databases Locally (Without Docker)

If you prefer not to use Docker, you can install the databases directly on Windows:

### 1. Install PostgreSQL

**Download and Install:**

- Go to https://www.postgresql.org/download/windows/
- Download PostgreSQL 15 or higher
- Run installer with these settings:
  - Port: 5432
  - Username: postgres
  - Password: (choose a password)

**Create Database:**

```sql
-- Open pgAdmin or psql
CREATE USER aarogya WITH PASSWORD 'aarogya_dev_password';
CREATE DATABASE aarogya_connect OWNER aarogya;
GRANT ALL PRIVILEGES ON DATABASE aarogya_connect TO aarogya;
```

**Update .env files:**

```
DATABASE_URL=postgresql://aarogya:aarogya_dev_password@localhost:5432/aarogya_connect
```

### 2. Install MongoDB

**Download and Install:**

- Go to https://www.mongodb.com/try/download/community
- Download MongoDB Community Server
- Run installer (choose "Complete" installation)
- Install as a Windows Service

**Verify Installation:**

```bash
mongosh
```

**Update .env files:**

```
MONGODB_URI=mongodb://localhost:27017/aarogya_connect
```

### 3. Install Redis

**Using Windows Subsystem for Linux (WSL):**

```bash
# Install WSL if not already installed
wsl --install

# In WSL terminal:
sudo apt update
sudo apt install redis-server
sudo service redis-server start
```

**Or use Redis for Windows (unofficial):**

- Download from https://github.com/microsoftarchive/redis/releases
- Extract and run `redis-server.exe`

**Update .env files:**

```
REDIS_URL=redis://localhost:6379
```

### 4. Install Elasticsearch (Optional for now)

Elasticsearch is not critical for the current implementation. You can skip it for now.

## After Installing Databases Locally

### 1. Verify Connections

**PostgreSQL:**

```bash
psql -U aarogya -d aarogya_connect
```

**MongoDB:**

```bash
mongosh
```

**Redis:**

```bash
redis-cli ping
# Should return: PONG
```

### 2. Continue Setup

```bash
# Install dependencies
npm install

# Set up database schema
cd packages\database
npx prisma generate
npx prisma migrate dev --name init

# Optional: Seed database
npm run prisma:seed

# Return to root
cd ..\..

# Start all services
npm run dev
```

## Quick Comparison

| Method            | Pros                             | Cons                                 |
| ----------------- | -------------------------------- | ------------------------------------ |
| **Docker**        | Easy setup, isolated, consistent | Requires Docker Desktop              |
| **Local Install** | No Docker needed, direct access  | More setup steps, harder to clean up |

## Recommendation

For development, **Docker is highly recommended** because:

- ✅ One command to start all databases
- ✅ Easy to reset and clean up
- ✅ Consistent across team members
- ✅ Matches production environment

## Need Help?

If you're having trouble with either approach, let me know and I can guide you through the specific steps!
