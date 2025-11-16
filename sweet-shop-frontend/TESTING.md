# Testing Guide - Frontend

This document provides a comprehensive guide to testing the Sweet Shop Frontend application.

## Test Setup

The frontend uses **Vitest** as the test runner and **React Testing Library** for component testing, following Test-Driven Development (TDD) principles.

## Test Structure

```
src/tests/
├── setup.js                    # Global test configuration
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

### Basic Commands

```bash
# Run all tests once
npm test -- --run

# Run tests in watch mode (default)
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage report
npm run test:coverage
```

### Watch Mode

When running `npm test` (without `--run`), Vitest will watch for file changes and re-run tests automatically. This is ideal for TDD workflow.

## Test Categories

### 1. Service Tests (`services/`)

Test the API service layer that communicates with the backend.

**authService.test.js**
- ✅ User registration
- ✅ User login
- ✅ User logout
- ✅ Error handling

**sweetService.test.js**
- ✅ Get all sweets
- ✅ Get sweet by ID
- ✅ Search sweets
- ✅ Create sweet
- ✅ Update sweet
- ✅ Delete sweet
- ✅ Purchase sweet
- ✅ Restock sweet

### 2. Store Tests (`store/`)

Test the Zustand state management store.

**authStore.test.js**
- ✅ Initial state
- ✅ Setting user
- ✅ Logout functionality
- ✅ Admin role checking

### 3. Component Tests (`components/`)

Test React components with user interactions.

**Login.test.jsx**
- ✅ Form rendering
- ✅ Successful login
- ✅ Error handling
- ✅ Loading states
- ✅ Form validation

**Register.test.jsx**
- ✅ Form rendering
- ✅ Successful registration
- ✅ Error handling
- ✅ Form validation
- ✅ Password requirements

**Dashboard.test.jsx**
- ✅ Sweet display
- ✅ Search and filter
- ✅ Purchase functionality
- ✅ Admin features (conditional rendering)
- ✅ Loading states
- ✅ Out of stock handling

**ProtectedRoute.test.jsx**
- ✅ Route protection
- ✅ Authentication checks
- ✅ Redirect behavior

## TDD Workflow

Following the Red-Green-Refactor cycle:

1. **Red**: Write a failing test first
   ```javascript
   it('should do something', () => {
     // Test that fails
     expect(something).toBe(expected)
   })
   ```

2. **Green**: Write minimal code to make the test pass
   ```javascript
   // Implementation that makes test pass
   ```

3. **Refactor**: Improve code while keeping tests green
   ```javascript
   // Refactored implementation
   // Tests should still pass
   ```

## Writing New Tests

### Service Test Example

```javascript
import { describe, it, expect, vi } from 'vitest'
import { myService } from '@/services/myService'
import api from '@/services/api'

vi.mock('@/services/api')

describe('myService', () => {
  it('should do something', async () => {
    api.get.mockResolvedValue({ data: { result: 'success' } })
    
    const result = await myService.doSomething()
    
    expect(api.get).toHaveBeenCalledWith('/endpoint')
    expect(result).toEqual({ result: 'success' })
  })
})
```

### Component Test Example

```javascript
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MyComponent from '@/components/MyComponent'

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(<MyComponent />)
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })

  it('should handle user interaction', async () => {
    const user = userEvent.setup()
    render(<MyComponent />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    expect(screen.getByText('Clicked')).toBeInTheDocument()
  })
})
```

## Mocking

### Mocking Services

```javascript
vi.mock('@/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))
```

### Mocking Zustand Store

```javascript
vi.mock('@/store/authStore', () => ({
  default: vi.fn((selector) => {
    const mockStore = {
      user: { id: '123', name: 'Test User' },
      isAuthenticated: true,
    }
    return selector(mockStore)
  }),
}))
```

### Mocking React Router

```javascript
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})
```

## Best Practices

1. **Isolation**: Each test should be independent
2. **Descriptive Names**: Test names should clearly describe what is being tested
3. **Arrange-Act-Assert**: Structure tests clearly
4. **Mock External Dependencies**: Don't make real API calls in tests
5. **Test User Behavior**: Test what users see and do, not implementation details
6. **Cover Edge Cases**: Test error scenarios and boundary conditions

## Coverage Goals

Aim for:
- **Services**: 100% coverage
- **Store**: 100% coverage
- **Components**: >80% coverage (focus on user interactions)

## Troubleshooting

### Tests not finding modules
- Check that all dependencies are installed
- Verify path aliases in `vitest.config.js`

### Mocking issues
- Ensure mocks are set up before imports
- Use `vi.clearAllMocks()` in `beforeEach`

### Component rendering issues
- Wrap components in necessary providers (Router, etc.)
- Check that all required props are provided

## Continuous Integration

Tests should be run in CI/CD pipeline:
```bash
npm test -- --run --coverage
```

This ensures all tests pass and coverage thresholds are met before deployment.


