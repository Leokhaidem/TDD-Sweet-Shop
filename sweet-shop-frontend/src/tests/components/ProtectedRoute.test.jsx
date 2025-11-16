import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { render } from '@testing-library/react'
import ProtectedRoute from '@/components/ProtectedRoute'

// Mock Zustand store - use hoisted to ensure variables are available
const { mockStore, mockUseAuthStore } = vi.hoisted(() => {
  const mockStore = {
    isAuthenticated: true,
  }
  const mockUseAuthStore = vi.fn((selector) => {
    if (selector) {
      return selector(mockStore)
    }
    return mockStore
  })
  return { mockStore, mockUseAuthStore }
})

vi.mock('@/store/authStore', () => ({
  default: mockUseAuthStore,
}))

describe('ProtectedRoute Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockStore.isAuthenticated = true
  })

  it('should render children when user is authenticated', () => {
    mockStore.isAuthenticated = true

    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </MemoryRouter>
    )

    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })

  it('should redirect to login when user is not authenticated', () => {
    mockStore.isAuthenticated = false

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </MemoryRouter>
    )

    // The Navigate component should redirect, so protected content should not be visible
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
  })
})
