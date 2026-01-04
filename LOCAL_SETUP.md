# Local Development Setup Guide

This guide will help you run the HRMS system locally using Docker Compose - **100% FREE, no cloud costs!**

## Prerequisites

### Install Docker Desktop

**Windows:**
1. Download Docker Desktop from: https://www.docker.com/products/docker-desktop
2. Run the installer
3. Restart your computer when prompted
4. Launch Docker Desktop
5. Wait for Docker to start (whale icon in system tray)

**Verify Installation:**
```powershell
docker --version
docker-compose --version
```

## Quick Start

### 1. Start All Services

```powershell
docker-compose -f docker-compose.local.yml up
```

This will:
- Start PostgreSQL database
- Start Redis cache
- Build and start Backend API
- Build and start Web frontend

### 2. Access the Application

- **Web Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **API Health Check**: http://localhost:3000/health
- **API Docs** (if Swagger enabled): http://localhost:3000/api/docs

### 3. Stop Services

Press `Ctrl+C` in the terminal, or:

```powershell
docker-compose -f docker-compose.local.yml down
```

### 4. Stop and Remove Data (Clean Start)

```powershell
docker-compose -f docker-compose.local.yml down -v
```

## Development Workflow

### Running in Background

```powershell
docker-compose -f docker-compose.local.yml up -d
```

### View Logs

```powershell
# All services
docker-compose -f docker-compose.local.yml logs -f

# Specific service
docker-compose -f docker-compose.local.yml logs -f backend
docker-compose -f docker-compose.local.yml logs -f web
```

### Restart a Service

```powershell
docker-compose -f docker-compose.local.yml restart backend
```

### Rebuild After Code Changes

```powershell
# Rebuild specific service
docker-compose -f docker-compose.local.yml up -d --build backend

# Rebuild all
docker-compose -f docker-compose.local.yml up -d --build
```

## Database Setup

### Run Migrations

```powershell
# Enter backend container
docker exec -it hrms-backend-local sh

# Run migrations
cd apps/backend
pnpm prisma migrate dev

# Generate Prisma Client
pnpm prisma generate

# Seed database (optional)
pnpm prisma:seed
```

### Access Database

**Using Adminer (Web UI):**
```powershell
# Add to docker-compose.local.yml or run separately:
docker run -d --name adminer --network hrms_hrms-network -p 8080:8080 adminer
```

Then access: http://localhost:8080
- System: PostgreSQL
- Server: postgres
- Username: postgres
- Password: postgres
- Database: hrms

**Using psql:**
```powershell
docker exec -it hrms-postgres-local psql -U postgres -d hrms
```

## Environment Variables

### Backend Environment

Create `apps/backend/.env`:
```env
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/hrms
REDIS_URL=redis://redis:6379
JWT_SECRET=dev-secret-key-change-in-production-min-32-chars
JWT_REFRESH_SECRET=dev-refresh-secret-key-change-in-production-min-32-chars
NODE_ENV=development
PORT=3000
```

### Frontend Environment

Create `apps/web/.env`:
```env
VITE_API_URL=http://localhost:3000/api/v1
```

## Troubleshooting

### Port Already in Use

If ports 3000, 5173, 5432, or 6379 are already in use:

1. **Find what's using the port:**
```powershell
# Windows
netstat -ano | findstr :3000
```

2. **Change ports in docker-compose.local.yml:**
```yaml
ports:
  - "3001:3000"  # Change host port
```

### Docker Not Starting

- Make sure Docker Desktop is running
- Check Windows WSL 2 is installed (Docker Desktop will prompt)
- Restart Docker Desktop

### Database Connection Issues

1. Check if postgres container is running:
```powershell
docker ps
```

2. Check postgres logs:
```powershell
docker logs hrms-postgres-local
```

3. Wait for health check to pass before starting backend

### Backend Not Starting

1. Check logs:
```powershell
docker logs hrms-backend-local
```

2. Make sure database is ready:
```powershell
docker exec hrms-postgres-local pg_isready -U postgres
```

3. Rebuild if code changed:
```powershell
docker-compose -f docker-compose.local.yml up -d --build backend
```

### Clear Everything and Start Fresh

```powershell
# Stop and remove all containers, networks, volumes
docker-compose -f docker-compose.local.yml down -v

# Remove all Docker images (optional)
docker system prune -a

# Start fresh
docker-compose -f docker-compose.local.yml up --build
```

## Development Tips

### Hot Reload

The backend is configured for hot reload with `pnpm dev`. Code changes will automatically restart the server.

### Database Changes

After changing Prisma schema:
```powershell
docker exec -it hrms-backend-local sh
cd apps/backend
pnpm prisma migrate dev
pnpm prisma generate
```

### View Running Containers

```powershell
docker ps
```

### Access Container Shell

```powershell
# Backend
docker exec -it hrms-backend-local sh

# Database
docker exec -it hrms-postgres-local sh

# Redis
docker exec -it hrms-redis-local sh
```

## Next Steps

1. ✅ Start services: `docker-compose -f docker-compose.local.yml up`
2. ✅ Access web app: http://localhost:5173
3. ✅ Run database migrations
4. ✅ Seed initial data (optional)
5. ✅ Start developing!

## Cost: $0.00

Everything runs on your local machine - no cloud costs, no subscriptions, completely free! 🎉

