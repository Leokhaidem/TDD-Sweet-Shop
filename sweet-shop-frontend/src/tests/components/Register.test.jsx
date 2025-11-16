import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import Register from '@/components/Register'

// Hoist all mocks to ensure they're available
const { mockNavigate, mockRegister, mockSetUser, mockStore } = vi.hoisted(() => {
  const mockNavigate = vi.fn()
  const mockRegister = vi.fn()
  const mockSetUser = vi.fn()
  const mockStore = {
    user: null,
    isAuthenticated: false,
    setUser: mockSetUser,
  }
  return { mockNavigate, mockRegister, mockSetUser, mockStore }
})

// Mock useNavigate
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

// Mock the services
vi.mock('@/services/authService', () => ({
  authService: {
    register: mockRegister,
  },
}))

// Mock Zustand store
vi.mock('@/store/authStore', () => ({
  default: vi.fn((selector) => {
    if (selector) {
      return selector(mockStore)
    }
    return mockStore
  }),
}))

const renderRegister = () => {
  return render(
    <BrowserRouter>
      <Register />
    </BrowserRouter>
  )
}

describe('Register Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockStore.user = null
    mockStore.isAuthenticated = false
    mockSetUser.mockClear()
    mockRegister.mockClear()
  })

  it('should render registration form with name, email, and password fields', () => {
    renderRegister()

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument()
  })

  it('should show link to login page', () => {
    renderRegister()

    const loginLink = screen.getByRole('link', { name: /login/i })
    expect(loginLink).toBeInTheDocument()
    expect(loginLink).toHaveAttribute('href', '/login')
  })

  it('should handle successful registration', async () => {
    const user = userEvent.setup()
    const mockUser = {
      id: '123',
      name: 'New User',
      email: 'newuser@example.com',
      role: 'user',
    }

    mockRegister.mockResolvedValue({
      message: 'User registered successfully',
      user: mockUser,
    })

    renderRegister()

    const nameInput = screen.getByLabelText(/name/i)
    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/password/i)
    const submitButton = screen.getByRole('button', { name: /register/i })

    await user.type(nameInput, 'New User')
    await user.type(emailInput, 'newuser@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith(
        'New User',
        'newuser@example.com',
        'password123'
      )
      expect(mockSetUser).toHaveBeenCalledWith(mockUser)
      expect(mockNavigate).toHaveBeenCalledWith('/')
    })
  })

  it('should display error message on registration failure', async () => {
    const user = userEvent.setup()

    mockRegister.mockRejectedValue({
      response: {
        data: { message: 'User exists' },
      },
    })

    renderRegister()

    const nameInput = screen.getByLabelText(/name/i)
    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/password/i)
    const submitButton = screen.getByRole('button', { name: /register/i })

    await user.type(nameInput, 'Test User')
    await user.type(emailInput, 'existing@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/user exists/i)).toBeInTheDocument()
    })
  })

  it('should require all fields', () => {
    renderRegister()

    const nameInput = screen.getByLabelText(/name/i)
    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/password/i)

    expect(nameInput).toBeRequired()
    expect(emailInput).toBeRequired()
    expect(passwordInput).toBeRequired()
  })

  it('should have minimum password length requirement', () => {
    renderRegister()

    const passwordInput = screen.getByLabelText(/password/i)
    expect(passwordInput).toHaveAttribute('minLength', '6')
  })
})

