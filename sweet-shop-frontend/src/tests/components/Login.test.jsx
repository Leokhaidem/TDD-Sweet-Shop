import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import Login from '@/components/Login'

// Hoist all mocks to ensure they're available
const { mockNavigate, mockLogin, mockSetUser, mockStore } = vi.hoisted(() => {
  const mockNavigate = vi.fn()
  const mockLogin = vi.fn()
  const mockSetUser = vi.fn()
  const mockStore = {
    user: null,
    isAuthenticated: false,
    setUser: mockSetUser,
  }
  return { mockNavigate, mockLogin, mockSetUser, mockStore }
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
    login: mockLogin,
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

const renderLogin = () => {
  return render(
    <BrowserRouter>
      <Login />
    </BrowserRouter>
  )
}

describe('Login Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockStore.user = null
    mockStore.isAuthenticated = false
    mockSetUser.mockClear()
    mockLogin.mockClear()
  })

  it('should render login form with email and password fields', () => {
    renderLogin()

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument()
  })

  it('should show link to register page', () => {
    renderLogin()

    const registerLink = screen.getByRole('link', { name: /register/i })
    expect(registerLink).toBeInTheDocument()
    expect(registerLink).toHaveAttribute('href', '/register')
  })

  it('should handle successful login', async () => {
    const user = userEvent.setup()
    const mockUser = {
      id: '123',
      name: 'Test User',
      email: 'test@example.com',
      role: 'user',
    }

    mockLogin.mockResolvedValue({
      message: 'Login successful',
      user: mockUser,
    })

    renderLogin()

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/password/i)
    const submitButton = screen.getByRole('button', { name: /login/i })

    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123')
      expect(mockSetUser).toHaveBeenCalledWith(mockUser)
      expect(mockNavigate).toHaveBeenCalledWith('/')
    })
  })

  it('should display error message on login failure', async () => {
    const user = userEvent.setup()

    mockLogin.mockRejectedValue({
      response: {
        data: { message: 'Invalid credentials' },
      },
    })

    renderLogin()

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/password/i)
    const submitButton = screen.getByRole('button', { name: /login/i })

    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'wrongpassword')
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument()
    })
  })

  it('should show loading state during login', async () => {
    const user = userEvent.setup()

    // Create a promise that we can control
    let resolveLogin
    const loginPromise = new Promise((resolve) => {
      resolveLogin = resolve
    })

    mockLogin.mockReturnValue(loginPromise)

    renderLogin()

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/password/i)
    const submitButton = screen.getByRole('button', { name: /login/i })

    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)

    // Check loading state
    expect(screen.getByRole('button', { name: /logging in/i })).toBeInTheDocument()
    expect(submitButton).toBeDisabled()

    // Resolve the promise
    resolveLogin({
      message: 'Login successful',
      user: { id: '123', name: 'Test User', email: 'test@example.com', role: 'user' },
    })

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /logging in/i })).not.toBeInTheDocument()
    })
  })

  it('should require email and password fields', () => {
    renderLogin()

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/password/i)

    expect(emailInput).toBeRequired()
    expect(passwordInput).toBeRequired()
  })
})

