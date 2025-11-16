import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { authService } from '@/services/authService'
import api from '@/services/api'

// Mock the api module
vi.mock('@/services/api', () => ({
  default: {
    post: vi.fn(),
  },
}))

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const mockUser = {
        id: '123',
        name: 'Test User',
        email: 'test@example.com',
        role: 'user',
      }

      const mockResponse = {
        data: {
          message: 'User registered successfully',
          user: mockUser,
        },
      }

      api.post.mockResolvedValue(mockResponse)

      const result = await authService.register('Test User', 'test@example.com', 'password123')

      expect(api.post).toHaveBeenCalledWith('/auth/register', {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      })
      expect(result).toEqual(mockResponse.data)
      expect(result.user).toEqual(mockUser)
    })

    it('should handle registration errors', async () => {
      const mockError = {
        response: {
          data: { message: 'User exists' },
        },
      }

      api.post.mockRejectedValue(mockError)

      await expect(
        authService.register('Test User', 'test@example.com', 'password123')
      ).rejects.toEqual(mockError)
    })
  })

  describe('login', () => {
    it('should login a user successfully', async () => {
      const mockUser = {
        id: '123',
        name: 'Test User',
        email: 'test@example.com',
        role: 'user',
      }

      const mockResponse = {
        data: {
          message: 'Login successful',
          user: mockUser,
        },
      }

      api.post.mockResolvedValue(mockResponse)

      const result = await authService.login('test@example.com', 'password123')

      expect(api.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password123',
      })
      expect(result).toEqual(mockResponse.data)
      expect(result.user).toEqual(mockUser)
    })

    it('should handle login errors', async () => {
      const mockError = {
        response: {
          data: { message: 'Invalid credentials' },
        },
      }

      api.post.mockRejectedValue(mockError)

      await expect(
        authService.login('test@example.com', 'wrongpassword')
      ).rejects.toEqual(mockError)
    })
  })

  describe('logout', () => {
    it('should logout successfully', async () => {
      const mockResponse = {
        data: {
          message: 'Logged out successfully',
        },
      }

      api.post.mockResolvedValue(mockResponse)

      const result = await authService.logout()

      expect(api.post).toHaveBeenCalledWith('/auth/logout')
      expect(result).toEqual(mockResponse.data)
    })

    it('should handle logout errors', async () => {
      const mockError = {
        response: {
          data: { message: 'Logout failed' },
        },
      }

      api.post.mockRejectedValue(mockError)

      await expect(authService.logout()).rejects.toEqual(mockError)
    })
  })
})



