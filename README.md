# HRMS System

A complete Human Resource Management System built with modern technologies, supporting web, mobile, and AI-powered features.

## 🏗️ Architecture

This is a monorepo built with:
- **Backend**: NestJS with TypeScript
- **Frontend**: React 18 with TypeScript and Vite
- **Mobile**: React Native with Expo
- **Database**: PostgreSQL 15 with Prisma ORM
- **Cache**: Redis
- **Package Manager**: pnpm with Turborepo

## 📁 Project Structure

```
hrms-system/
├── apps/
│   ├── backend/          # NestJS backend API
│   ├── web/              # React web frontend
│   └── mobile/           # React Native mobile app
├── packages/
│   ├── shared/           # Shared TypeScript types and utilities
│   ├── ui-components/    # Shared UI components
│   └── config/           # Shared configuration
├── infrastructure/
│   ├── docker/           # Docker configurations
│   └── kubernetes/       # Kubernetes configurations
└── docs/                 # Documentation
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Docker and Docker Compose
- PostgreSQL 15 (or use Docker)
- Redis (or use Docker)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd hrms-system
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp apps/backend/.env.example apps/backend/.env
   cp apps/web/.env.example apps/web/.env
   cp apps/mobile/.env.example apps/mobile/.env
   ```

4. **Start Docker services**
   ```bash
   docker-compose up -d
   ```

5. **Run database migrations**
   ```bash
   pnpm db:migrate
   ```

6. **Start development servers**
   ```bash
   pnpm dev
   ```

## 📝 Available Scripts

- `pnpm dev` - Start all apps in development mode
- `pnpm build` - Build all apps for production
- `pnpm test` - Run tests across all apps
- `pnpm lint` - Lint all apps
- `pnpm format` - Format code with Prettier
- `pnpm db:migrate` - Run database migrations
- `pnpm db:generate` - Generate Prisma client
- `pnpm db:studio` - Open Prisma Studio

## 🏛️ Core Modules

1. **Authentication & Authorization** - JWT-based auth with RBAC
2. **Employee Management** - Complete employee lifecycle
3. **Attendance Management** - Clock in/out with geofencing
4. **Leave Management** - Leave requests with approval workflow
5. **Payroll Management** - Salary calculation and payslip generation
6. **Department & Organization** - Org structure and hierarchy
7. **Performance Management** - Reviews and goals
8. **Recruitment** - Job postings and candidate management
9. **Training** - Courses and certifications
10. **Benefits** - Employee benefits management

## 🔧 Technology Stack

### Backend
- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL
- Redis
- JWT
- bcrypt

### Frontend
- React 18
- TypeScript
- Vite
- React Router v6
- TanStack Query
- Zustand
- Tailwind CSS
- Shadcn/ui

### Mobile
- React Native
- Expo
- TypeScript
- React Navigation

## 📚 Documentation

- [API Documentation](./docs/api.md)
- [Database Schema](./docs/database.md)
- [Deployment Guide](./docs/deployment.md)
- [Contributing Guide](./docs/contributing.md)

## 🧪 Testing

Run tests with:
```bash
pnpm test
```

## 🚢 Deployment

See [Deployment Guide](./docs/deployment.md) for production deployment instructions.

## 📄 License

[Your License Here]

## 👥 Contributors

[Your Team Here]

