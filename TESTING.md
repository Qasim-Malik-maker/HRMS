# Testing Documentation

## Overview

Comprehensive testing setup for the HRMS system with Jest for backend and Vitest with React Testing Library for frontend.

## Backend Testing

### Setup
- **Framework**: Jest with ts-jest
- **Location**: `apps/backend/`
- **Configuration**: `jest.config.js`
- **Test Files**: `**/*.spec.ts` (co-located with source)

### Running Tests

```bash
# Run all tests
cd apps/backend
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:cov

# Run E2E tests
pnpm test:e2e
```

### Coverage Goals
- Lines: 80%+
- Functions: 80%+
- Branches: 80%+
- Statements: 80%+

### Test Structure

```
apps/backend/
├── src/
│   ├── auth/
│   │   └── auth.service.spec.ts
│   ├── employees/
│   │   └── employees.service.spec.ts
│   └── attendance/
│       └── attendance.service.spec.ts
└── test/
    ├── setup.ts
    ├── jest-e2e.json
    └── app.e2e-spec.ts
```

### Example Test

```typescript
describe('ServiceName', () => {
  let service: ServiceName;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ServiceName,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ServiceName>(ServiceName);
  });

  it('should do something', async () => {
    // Arrange
    const input = { ... };
    
    // Act
    const result = await service.method(input);
    
    // Assert
    expect(result).toEqual(expected);
  });
});
```

## Frontend Testing

### Setup
- **Framework**: Vitest with React Testing Library
- **Location**: `apps/web/`
- **Configuration**: `vitest.config.ts`
- **Test Files**: `**/*.test.tsx`

### Running Tests

```bash
# Run all tests
cd apps/web
pnpm test

# Run tests in watch mode
pnpm test --watch

# Run tests with UI
pnpm test:ui

# Run tests with coverage
pnpm test --coverage
```

### Coverage Goals
- Lines: 80%+
- Functions: 80%+
- Branches: 80%+
- Statements: 80%+

### Test Structure

```
apps/web/
├── src/
│   ├── test/
│   │   ├── setup.ts
│   │   └── utils.tsx
│   ├── components/
│   │   ├── ui/
│   │   │   └── button.test.tsx
│   │   └── auth/
│   │       └── protected-route.test.tsx
│   └── hooks/
│       └── use-employees.test.ts
```

### Example Test

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '../test/utils';
import Component from './Component';

describe('Component', () => {
  it('renders correctly', () => {
    render(<Component />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('handles user interaction', async () => {
    const { user } = render(<Component />);
    await user.click(screen.getByRole('button'));
    expect(screen.getByText('Clicked')).toBeInTheDocument();
  });
});
```

## CI/CD Integration

### GitHub Actions

Both backend and frontend have GitHub Actions workflows configured:

- **Backend**: `.github/workflows/test.yml` in `apps/backend/`
- **Frontend**: `.github/workflows/test.yml` in `apps/web/`

These workflows:
- Run tests on push/PR to main/develop
- Generate coverage reports
- Upload coverage to Codecov

## Best Practices

1. **Test Coverage**: Aim for 80%+ coverage on all modules
2. **Test Organization**: Co-locate tests with source files
3. **Mocking**: Mock external dependencies (Prisma, APIs, etc.)
4. **Test Naming**: Use descriptive test names that explain what is being tested
5. **AAA Pattern**: Arrange, Act, Assert
6. **Isolation**: Each test should be independent
7. **Fast Tests**: Keep tests fast and focused

## Next Steps

1. Add more unit tests for remaining services
2. Add integration tests for API endpoints
3. Add E2E tests for critical user flows
4. Set up test coverage reporting dashboard
5. Add performance tests for critical paths

