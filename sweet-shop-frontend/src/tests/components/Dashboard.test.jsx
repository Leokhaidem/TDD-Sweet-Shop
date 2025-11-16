import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import Dashboard from '@/components/Dashboard'
import { sweetService } from '@/services/sweetService'
import useAuthStore from '@/store/authStore'

// Mock the services
vi.mock('@/services/sweetService')
vi.mock('@/store/authStore', () => ({
  default: vi.fn((selector) => {
    const mockStore = {
      user: { id: '123', name: 'Test User', email: 'test@example.com', role: 'user' },
      isAuthenticated: true,
      isAdmin: () => false,
    }
    return selector(mockStore)
  }),
}))

const mockSweets = [
  {
    _id: '1',
    name: 'Chocolate Bar',
    category: 'Chocolate',
    price: 5.99,
    quantity: 10,
  },
  {
    _id: '2',
    name: 'Lollipop',
    category: 'Candy',
    price: 2.99,
    quantity: 0,
  },
]

const renderDashboard = () => {
  return render(
    <BrowserRouter>
      <Dashboard />
    </BrowserRouter>
  )
}

describe('Dashboard Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    sweetService.getAllSweets.mockResolvedValue(mockSweets)
    sweetService.searchSweets.mockResolvedValue(mockSweets)
  })

  it('should render dashboard with user welcome message', async () => {
    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText(/welcome back/i)).toBeInTheDocument()
      expect(screen.getByText(/test user/i)).toBeInTheDocument()
    })
  })

  it('should display all sweets', async () => {
    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('Chocolate Bar')).toBeInTheDocument()
      expect(screen.getByText('Lollipop')).toBeInTheDocument()
    })
  })

  it('should display sweet details correctly', async () => {
    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('Chocolate Bar')).toBeInTheDocument()
      expect(screen.getByText('Chocolate')).toBeInTheDocument()
      expect(screen.getByText('$5.99')).toBeInTheDocument()
      expect(screen.getByText(/10 in stock/i)).toBeInTheDocument()
    })
  })

  it('should disable purchase button when quantity is zero', async () => {
    renderDashboard()

    await waitFor(() => {
      const purchaseButtons = screen.getAllByRole('button', { name: /purchase|out of stock/i })
      const outOfStockButton = purchaseButtons.find((btn) =>
        btn.textContent.includes('Out of Stock')
      )
      expect(outOfStockButton).toBeDisabled()
    })
  })

  it('should enable purchase button when quantity is available', async () => {
    renderDashboard()

    await waitFor(() => {
      const purchaseButtons = screen.getAllByRole('button', { name: /purchase/i })
      const availableButton = purchaseButtons.find((btn) => btn.textContent === 'Purchase')
      expect(availableButton).not.toBeDisabled()
    })
  })

  it('should handle purchase action', async () => {
    const user = userEvent.setup()
    const updatedSweet = { ...mockSweets[0], quantity: 9 }
    sweetService.purchaseSweet.mockResolvedValue(updatedSweet)
    sweetService.getAllSweets.mockResolvedValue([updatedSweet, mockSweets[1]])

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('Chocolate Bar')).toBeInTheDocument()
    })

    const purchaseButtons = screen.getAllByRole('button', { name: /purchase/i })
    const purchaseButton = purchaseButtons[0]

    await user.click(purchaseButton)

    await waitFor(() => {
      expect(sweetService.purchaseSweet).toHaveBeenCalledWith('1', 1)
      expect(sweetService.getAllSweets).toHaveBeenCalledTimes(2) // Initial load + after purchase
    })
  })

  it('should show search and filter inputs', async () => {
    renderDashboard()

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/search by name/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/category/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/min price/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/max price/i)).toBeInTheDocument()
    })
  })

  it('should not show admin features for regular users', async () => {
    renderDashboard()

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /add new sweet/i })).not.toBeInTheDocument()
    })
  })

  it('should show admin features for admin users', async () => {
    // Mock admin user
    vi.mocked(useAuthStore).mockImplementation((selector) => {
      const mockStore = {
        user: { id: '123', name: 'Admin User', email: 'admin@example.com', role: 'admin' },
        isAuthenticated: true,
        isAdmin: () => true,
      }
      return selector(mockStore)
    })

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /add new sweet/i })).toBeInTheDocument()
    })
  })

  it('should show loading state initially', () => {
    sweetService.getAllSweets.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(mockSweets), 100))
    )

    renderDashboard()

    expect(screen.getByText(/loading sweets/i)).toBeInTheDocument()
  })
})


