# Authentication & Authorization Module

Complete authentication and authorization system with JWT, RBAC, and password policies.

## Features

- ✅ User registration with email verification
- ✅ JWT-based authentication (access + refresh tokens)
- ✅ Password policies (min 8 chars, uppercase, lowercase, number)
- ✅ Password history tracking (last 5 passwords)
- ✅ Rate limiting (5 login attempts per 15 minutes)
- ✅ Role-Based Access Control (RBAC)
- ✅ Permission-based access control
- ✅ Password reset flow
- ✅ Email verification
- ✅ Audit logging
- ✅ Login history tracking

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user (rate limited: 5 attempts/15min)
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user information

### Password Management

- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token

### Email Verification

- `POST /api/auth/verify-email` - Verify email address

## Usage Examples

### Register a User

```bash
POST /api/auth/register
{
  "email": "john.doe@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe"
}
```

### Login

```bash
POST /api/auth/login
{
  "email": "john.doe@example.com",
  "password": "SecurePass123"
}

Response:
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "john.doe@example.com",
    "roles": [...],
    "permissions": [...]
  }
}
```

### Use Protected Routes

```typescript
// In your controller
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { Roles } from './auth/decorators/roles.decorator';
import { RolesGuard } from './auth/guards/roles.guard';
import { Permissions } from './auth/decorators/permissions.decorator';
import { PermissionsGuard } from './auth/guards/permissions.guard';
import { CurrentUser } from './auth/decorators/current-user.decorator';

@Controller('employees')
@UseGuards(JwtAuthGuard)
export class EmployeesController {
  @Get()
  @Roles('HR', 'ADMIN')
  @UseGuards(RolesGuard)
  findAll(@CurrentUser() user: any) {
    // Only HR and ADMIN can access
  }

  @Post()
  @Permissions('employee:create')
  @UseGuards(PermissionsGuard)
  create(@CurrentUser() user: any) {
    // Only users with 'employee:create' permission can access
  }
}
```

## Guards

- **JwtAuthGuard** - Validates JWT token
- **RolesGuard** - Checks if user has required roles
- **PermissionsGuard** - Checks if user has required permissions

## Decorators

- **@CurrentUser()** - Get current authenticated user
- **@Roles(...roles)** - Require specific roles
- **@Permissions(...permissions)** - Require specific permissions

## Password Policies

- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- Cannot reuse last 5 passwords

## Token Configuration

- **Access Token**: 15 minutes (configurable via `JWT_EXPIRES_IN`)
- **Refresh Token**: 7 days (configurable via `JWT_REFRESH_EXPIRES_IN`)

## Security Features

- Password hashing with bcrypt (10 salt rounds)
- Rate limiting on login endpoint
- JWT token expiration
- Email verification required before login
- Audit logging for all auth events
- Login history tracking

## Environment Variables

```env
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_REFRESH_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

