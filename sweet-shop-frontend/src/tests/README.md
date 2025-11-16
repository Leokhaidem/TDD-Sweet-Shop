# Frontend Tests

This directory contains all frontend tests following Test-Driven Development (TDD) principles.

## Test Structure

```
tests/
├── setup.js                    # Test configuration and global setup
├── utils/
│   └── testUtils.jsx          # Test utility functions
├── services/
│   ├── authService.test.js    # Authentication service tests
│   └── sweetService.test.js   # Sweet management service tests
├── store/
│   └── authStore.test.js      # Zustand store tests
└── components/
    ├── Login.test.jsx         # Login component tests
    ├── Register.test.jsx      # Register component tests
    ├── Dashboard.test.jsx     # Dashboard component tests
    └── ProtectedRoute.test.jsx # Protected route tests
```

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm test -- --watch
```

### Run tests with UI
```bash
npm run test:ui
```

### Run tests with coverage
```bash
npm run test:coverage
```

## Test Coverage

The test suite covers:

### Services (100% coverage)
- ✅ `authService`: Register, login, logout functionality
- ✅ `sweetService`: All CRUD operations, search, purchase, restock

### Store (100% coverage)
- ✅ `authStore`: User state management, authentication status, admin role checking

### Components
- ✅ `Login`: Form rendering, successful login, error handling, loading states
- ✅ `Register`: Form rendering, successful registration, error handling, validation
- ✅ `Dashboard`: Sweet display, search/filter, purchase functionality, admin features
- ✅ `ProtectedRoute`: Route protection, authentication checks

## Test Principles

Following TDD (Test-Driven Development):
1. **Red**: Write a failing test first
2. **Green**: Implement the minimum code to make it pass
3. **Refactor**: Improve the code while keeping tests green

## Mocking

- Services are mocked using Vitest's `vi.mock()`
- Zustand store is mocked for component tests
- React Router is mocked for navigation tests
- localStorage is mocked for persistence tests

## Best Practices

1. Each test should be independent and isolated
2. Tests should be descriptive and readable
3. Use meaningful test names that describe what is being tested
4. Mock external dependencies
5. Test both success and error cases
6. Test edge cases and boundary conditions



