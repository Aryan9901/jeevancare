# Quick Start Guide

Get Aarogya Connect up and running in 5 minutes.

## Prerequisites

Ensure you have installed:
- [Node.js 20+](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/)

## Step 1: Install Dependencies

```bash
npm install
```

This will install all dependencies for the monorepo using npm workspaces.

## Step 2: Set Up Environment Variables

```bash
# Copy root environment file
copy .env.example .env

# Copy service-specific environment files
copy apps\user-service\.env.example apps\user-service\.env
copy apps\patient-portal\.env.example apps\patient-portal\.env
```

The default values in `.env.example` are configured to work with the Docker setup.

## Step 3: Start Docker Services

```bash
npm run docker:dev
```

This starts:
- PostgreSQL on port 5432
- MongoDB on port 27017
- Redis on port 6379
- Elasticsearch on port 9200

Wait for all services to be healthy (about 30 seconds).

## Step 4: Verify Docker Services

```bash
docker ps
```

You should see 4 containers running:
- aarogya-postgres
- aarogya-mongodb
- aarogya-redis
- aarogya-elasticsearch

## Step 5: Start Development Servers

```bash
npm run dev
```

This starts all applications in development mode:
- **Patient Portal**: http://localhost:3001
- **User Service**: http://localhost:3000

## Verify Installation

### Check User Service Health
Open your browser or use curl:
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{"status":"ok","service":"user-service"}
```

### Check Patient Portal
Open http://localhost:3001 in your browser.

You should see the Aarogya Connect landing page.

## Next Steps

### 1. Explore the Codebase

```
apps/
├── patient-portal/     # Frontend for patients
├── user-service/       # Backend authentication service
└── ...                 # More services to be added

packages/
└── shared/             # Shared code across services
```

### 2. Run Tests

```bash
npm run test
```

### 3. Check Code Quality

```bash
# Lint code
npm run lint

# Format code
npm run format

# Type check
npm run type-check
```

### 4. Build for Production

```bash
npm run build
```

## Common Issues

### Port Already in Use

If you see "port already in use" errors:

**Windows:**
```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual process ID)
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

### Module Not Found Errors

```bash
# Clean install
npm run clean
del /s /q node_modules
npm install
```

## Development Tips

### Hot Reloading
All services support hot reloading. Changes to code will automatically reload the service.

### View Docker Logs
```bash
npm run docker:logs
```

### Stop Docker Services
```bash
npm run docker:down
```

### Work on Specific Service
```bash
cd apps/user-service
npm run dev
```

### Add New Dependencies
```bash
# Add to specific workspace
npm install <package> --workspace=@aarogya/user-service

# Add to root (dev dependencies)
npm install -D <package>
```

## Project Structure

- `apps/` - Individual applications (frontend and backend services)
- `packages/` - Shared packages used across apps
- `docker/` - Docker configuration and scripts
- `.kiro/` - Project specifications and documentation

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start all services in development mode |
| `npm run build` | Build all packages and apps |
| `npm run test` | Run all tests |
| `npm run lint` | Lint all code |
| `npm run format` | Format code with Prettier |
| `npm run type-check` | Type check TypeScript |
| `npm run docker:dev` | Start Docker services |
| `npm run docker:down` | Stop Docker services |
| `npm run docker:logs` | View Docker logs |

## Getting Help

- Check [README.md](./README.md) for detailed documentation
- Review [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
- See [.kiro/specs/aarogya-connect/](./.kiro/specs/aarogya-connect/) for requirements and design docs

## Ready to Code!

You're all set! Start implementing features from the task list in `.kiro/specs/aarogya-connect/tasks.md`.

Happy coding! 🚀
