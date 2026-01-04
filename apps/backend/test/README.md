# Backend Testing

Comprehensive testing setup for the HRMS backend using Jest.

## Test Structure

```
test/
├── setup.ts              # Test utilities and mocks
├── jest-e2e.json        # E2E test configuration
└── app.e2e-spec.ts      # E2E test example

src/
└── **/*.spec.ts         # Unit tests (co-located with source)
```

## Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:cov

# Run E2E tests
pnpm test:e2e
```

## Coverage Goals

- **Lines**: 80%+
- **Functions**: 80%+
- **Branches**: 80%+
- **Statements**: 80%+

## Test Types

### Unit Tests
- Service layer tests
- Controller tests
- Guard tests
- Decorator tests
- Utility function tests

### Integration Tests
- Module integration
- Database operations
- API endpoint tests

### E2E Tests
- Full request/response cycles
- Authentication flows
- Complete workflows

## Writing Tests

### Service Test Example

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

## Mocking

- Prisma Service: Mocked in test setup
- External APIs: Mocked with jest.fn()
- File system: Mocked where needed
- Email service: Mocked to prevent actual sends

