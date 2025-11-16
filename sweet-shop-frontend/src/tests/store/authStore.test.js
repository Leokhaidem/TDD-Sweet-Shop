import { describe, it, expect, beforeEach, vi } from 'vitest'
import useAuthStore from '@/store/authStore'

// Mock localStorage
const localStorageMock = (() => {
  let store = {}

  return {
    getItem: vi.fn((key) => store[key] || null),
    setItem: vi.fn((key, value) => {
      store[key] = value.toString()
    }),
    removeItem: vi.fn((key) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      store = {}
    }),
  }
})()

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

describe('authStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
    })
    localStorage.clear()
  })

  describe('initial state', () => {
    it('should have null user and false isAuthenticated initially', () => {
      const state = useAuthStore.getState()
      expect(state.user).toBeNull()
      expect(state.isAuthenticated).toBe(false)
    })
  })

  describe('setUser', () => {
    it('should set user and isAuthenticated to true', () => {
      const mockUser = {
        id: '123',
        name: 'Test User',
        email: 'test@example.com',
        role: 'user',
      }

      useAuthStore.getState().setUser(mockUser)

      const state = useAuthStore.getState()
      expect(state.user).toEqual(mockUser)
      expect(state.isAuthenticated).toBe(true)
    })

    it('should set isAuthenticated to false when user is null', () => {
      useAuthStore.getState().setUser(null)

      const state = useAuthStore.getState()
      expect(state.user).toBeNull()
      expect(state.isAuthenticated).toBe(false)
    })
  })

  describe('logout', () => {
    it('should clear user and set isAuthenticated to false', () => {
      // First set a user
      const mockUser = {
        id: '123',
        name: 'Test User',
        email: 'test@example.com',
        role: 'user',
      }

      useAuthStore.getState().setUser(mockUser)
      expect(useAuthStore.getState().isAuthenticated).toBe(true)

      // Then logout
      useAuthStore.getState().logout()

      const state = useAuthStore.getState()
      expect(state.user).toBeNull()
      expect(state.isAuthenticated).toBe(false)
    })
  })

  describe('isAdmin', () => {
    it('should return true for admin users', () => {
      const adminUser = {
        id: '123',
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
      }

      useAuthStore.getState().setUser(adminUser)

      const isAdmin = useAuthStore.getState().isAdmin()
      expect(isAdmin).toBe(true)
    })

    it('should return false for regular users', () => {
      const regularUser = {
        id: '123',
        name: 'Regular User',
        email: 'user@example.com',
        role: 'user',
      }

      useAuthStore.getState().setUser(regularUser)

      const isAdmin = useAuthStore.getState().isAdmin()
      expect(isAdmin).toBe(false)
    })

    it('should return false when no user is logged in', () => {
      useAuthStore.getState().logout()

      const isAdmin = useAuthStore.getState().isAdmin()
      expect(isAdmin).toBe(false)
    })
  })
})



