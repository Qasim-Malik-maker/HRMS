# HRMS Mobile App

React Native mobile application for the HRMS system built with Expo, TypeScript, and React Navigation.

## Features

- ✅ React Native with Expo
- ✅ TypeScript support
- ✅ React Navigation (Stack + Bottom Tabs)
- ✅ Zustand for state management
- ✅ React Query for data fetching
- ✅ Secure token storage (expo-secure-store)
- ✅ Authentication flow
- ✅ Protected navigation
- ✅ Core screens (Dashboard, Attendance, Leaves, Profile)

## Project Structure

```
src/
├── lib/
│   └── api/          # API client and endpoints
├── navigation/       # Navigation configuration
├── screens/          # Screen components
│   ├── auth/        # Authentication screens
│   ├── dashboard/   # Dashboard screen
│   ├── attendance/  # Attendance screens
│   ├── leaves/      # Leave screens
│   └── profile/     # Profile screen
├── store/           # Zustand stores
└── types/           # TypeScript types
```

## Getting Started

### Install Dependencies

```bash
pnpm install
```

### Environment Variables

Create a `.env` file in the root of `apps/mobile`:

```env
EXPO_PUBLIC_API_URL=http://localhost:3000/api
```

### Development

```bash
# Start Expo development server
pnpm start

# Run on Android
pnpm android

# Run on iOS
pnpm ios

# Run on web
pnpm web
```

## Features Implemented

### Authentication
- Login screen with email/password
- Secure token storage
- Auto-logout on token expiry
- Protected navigation
- Persistent authentication state

### Navigation
- Stack navigation for auth flow
- Bottom tab navigation for main app
- Protected routes
- Auto-navigation based on auth state

### Screens
- **Login**: Email/password authentication
- **Dashboard**: Overview with quick actions
- **Attendance**: Clock in/out (placeholder)
- **Leaves**: Leave management (placeholder)
- **Profile**: User profile and logout

### State Management
- Auth store with Zustand
- Secure storage integration
- Token management
- User profile management

### API Client
- Axios instance with interceptors
- Automatic token injection
- Token refresh on 401
- Error handling

## Next Steps

- [ ] Build attendance clock in/out with location
- [ ] Add photo capture for attendance
- [ ] Implement offline support
- [ ] Build leave application form
- [ ] Add push notifications
- [ ] Implement biometric authentication
- [ ] Add dark mode support

## Tech Stack

- **React Native 0.72** - Mobile framework
- **Expo ~49** - Development platform
- **TypeScript** - Type safety
- **React Navigation** - Navigation
- **Zustand** - State management
- **React Query** - Data fetching
- **Axios** - HTTP client
- **expo-secure-store** - Secure storage

