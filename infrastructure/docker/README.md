# Docker Development Environment

This directory contains Docker configurations for local development.

## Services

- **PostgreSQL 15** - Main database (port 5432)
- **Redis 7** - Caching and session storage (port 6379)
- **Adminer** - Database management UI (port 8080)
- **Redis Commander** - Redis management UI (port 8081)

## Quick Start

1. **Start all services:**
   ```bash
   docker-compose up -d
   ```

2. **View logs:**
   ```bash
   docker-compose logs -f
   ```

3. **Stop all services:**
   ```bash
   docker-compose down
   ```

4. **Stop and remove volumes (⚠️ deletes data):**
   ```bash
   docker-compose down -v
   ```

## Access Services

- **PostgreSQL:** `localhost:5432`
  - User: `postgres`
  - Password: `postgres`
  - Database: `hrms`

- **Redis:** `localhost:6379`
  - No password by default

- **Adminer:** http://localhost:8080
  - System: `PostgreSQL`
  - Server: `postgres`
  - Username: `postgres`
  - Password: `postgres`
  - Database: `hrms`

- **Redis Commander:** http://localhost:8081

## Database Migrations

After starting the services, run migrations:

```bash
cd apps/backend
pnpm prisma migrate dev
pnpm prisma generate
pnpm prisma db seed
```

## Troubleshooting

### Port already in use
If ports 5432, 6379, 8080, or 8081 are already in use, you can:
1. Stop the conflicting service
2. Or modify ports in `docker-compose.yml`

### Reset database
To completely reset the database:
```bash
docker-compose down -v
docker-compose up -d
cd apps/backend
pnpm prisma migrate dev
pnpm prisma db seed
```

### View container logs
```bash
docker-compose logs postgres
docker-compose logs redis
```

