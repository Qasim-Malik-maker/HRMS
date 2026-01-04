# Frontend Testing

Comprehensive testing setup for the HRMS web frontend using Vitest and React Testing Library.

## Test Structure

```
src/
├── test/
│   ├── setup.ts         # Test setup and mocks
│   └── utils.tsx        # Test utilities
└── **/*.test.tsx        # Component tests
```

## Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test --watch

# Run tests with UI
pnpm test:ui

# Run tests with coverage
pnpm test --coverage
```

## Coverage Goals

- **Lines**: 80%+
- **Functions**: 80%+
- **Branches**: 80%+
- **Statements**: 80%+

## Test Types

### Component Tests
- UI component rendering
- User interactions
- Props handling
- State management

### Hook Tests
- Custom hook behavior
- State updates
- Side effects

### Integration Tests
- Component integration
- API integration
- Navigation flows

## Writing Tests

### Component Test Example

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

## Mocking

- API calls: Mocked with MSW or vi.mock()
- React Query: Test wrapper provided
- Router: BrowserRouter in test utils
- External libraries: Mocked as needed

