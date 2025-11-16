import { BrowserRouter } from 'react-router-dom'
import { render } from '@testing-library/react'

// Custom render function that includes router
export const renderWithRouter = (ui, { route = '/' } = {}) => {
  window.history.pushState({}, 'Test page', route)
  return render(ui, { wrapper: BrowserRouter })
}

// Mock user for testing
export const createMockUser = (overrides = {}) => ({
  id: '123',
  name: 'Test User',
  email: 'test@example.com',
  role: 'user',
  ...overrides,
})

// Mock admin user
export const createMockAdmin = () => createMockUser({
  role: 'admin',
  name: 'Admin User',
  email: 'admin@example.com',
})



