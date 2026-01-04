# HRMS Web Frontend

React frontend application for the HRMS system built with TypeScript, Vite, and Tailwind CSS.

## Features

- ✅ React 18 with TypeScript
- ✅ Vite for fast development
- ✅ React Router for routing
- ✅ Zustand for state management
- ✅ React Query for data fetching
- ✅ Tailwind CSS for styling
- ✅ Authentication flow
- ✅ Protected routes
- ✅ Responsive layout
- ✅ Form handling with React Hook Form
- ✅ Type-safe API client

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── ui/             # UI components (Button, Input, Card, etc.)
│   ├── layout/         # Layout components
│   └── auth/           # Authentication components
├── pages/              # Page components
│   ├── auth/           # Authentication pages
│   └── dashboard/      # Dashboard page
├── lib/                # Libraries and utilities
│   └── api/            # API client and endpoints
├── store/              # Zustand stores
├── types/              # TypeScript types
└── utils/              # Utility functions
```

## Getting Started

### Install Dependencies

```bash
pnpm install
```

### Environment Variables

Create a `.env` file in the root of `apps/web`:

```env
VITE_API_URL=http://localhost:3000/api
VITE_ENV=development
```

### Development

```bash
pnpm dev
```

The app will be available at `http://localhost:5173`

### Build

```bash
pnpm build
```

### Preview Production Build

```bash
pnpm preview
```

## Features Implemented

### Authentication
- Login page with email/password
- Protected routes
- Token refresh handling
- Auto-logout on token expiry
- Persistent authentication state

### Layout
- Sidebar navigation
- User info display
- Responsive design

### State Management
- Auth store with Zustand
- Persistent storage
- Token management

### API Client
- Axios instance with interceptors
- Automatic token injection
- Token refresh on 401
- Error handling

## Next Steps

- [ ] Employee Management UI
- [ ] Department Management UI
- [ ] Attendance Management UI
- [ ] Leave Management UI
- [ ] Payroll Management UI
- [ ] Dashboard with real data
- [ ] Charts and analytics
- [ ] File uploads
- [ ] Notifications
- [ ] Search and filters

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router** - Routing
- **Zustand** - State management
- **React Query** - Data fetching
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **React Hook Form** - Form handling
- **Zod** - Schema validation

