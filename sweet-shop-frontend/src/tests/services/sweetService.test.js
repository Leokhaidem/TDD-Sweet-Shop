import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { sweetService } from '@/services/sweetService'
import api from '@/services/api'

// Mock the api module
vi.mock('@/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('sweetService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('getAllSweets', () => {
    it('should fetch all sweets successfully', async () => {
      const mockSweets = [
        { _id: '1', name: 'Chocolate', category: 'Candy', price: 5.99, quantity: 10 },
        { _id: '2', name: 'Lollipop', category: 'Candy', price: 2.99, quantity: 20 },
      ]

      const mockResponse = { data: mockSweets }
      api.get.mockResolvedValue(mockResponse)

      const result = await sweetService.getAllSweets()

      expect(api.get).toHaveBeenCalledWith('/sweets')
      expect(result).toEqual(mockSweets)
      expect(result).toHaveLength(2)
    })
  })

  describe('getSweetById', () => {
    it('should fetch a sweet by id successfully', async () => {
      const mockSweet = {
        _id: '1',
        name: 'Chocolate',
        category: 'Candy',
        price: 5.99,
        quantity: 10,
      }

      const mockResponse = { data: mockSweet }
      api.get.mockResolvedValue(mockResponse)

      const result = await sweetService.getSweetById('1')

      expect(api.get).toHaveBeenCalledWith('/sweets/1')
      expect(result).toEqual(mockSweet)
    })
  })

  describe('searchSweets', () => {
    it('should search sweets with parameters', async () => {
      const mockSweets = [
        { _id: '1', name: 'Chocolate', category: 'Candy', price: 5.99, quantity: 10 },
      ]

      const searchParams = {
        name: 'chocolate',
        category: 'Candy',
        minPrice: 2,
        maxPrice: 10,
      }

      const mockResponse = { data: mockSweets }
      api.get.mockResolvedValue(mockResponse)

      const result = await sweetService.searchSweets(searchParams)

      expect(api.get).toHaveBeenCalledWith('/sweets/search', { params: searchParams })
      expect(result).toEqual(mockSweets)
    })
  })

  describe('createSweet', () => {
    it('should create a new sweet successfully', async () => {
      const newSweet = {
        name: 'New Candy',
        category: 'Candy',
        price: 3.99,
        quantity: 15,
      }

      const mockResponse = {
        data: { _id: '3', ...newSweet },
      }

      api.post.mockResolvedValue(mockResponse)

      const result = await sweetService.createSweet(newSweet)

      expect(api.post).toHaveBeenCalledWith('/sweets', newSweet)
      expect(result).toEqual(mockResponse.data)
    })
  })

  describe('updateSweet', () => {
    it('should update a sweet successfully', async () => {
      const updateData = {
        name: 'Updated Candy',
        price: 4.99,
      }

      const mockResponse = {
        data: { _id: '1', ...updateData, category: 'Candy', quantity: 10 },
      }

      api.put.mockResolvedValue(mockResponse)

      const result = await sweetService.updateSweet('1', updateData)

      expect(api.put).toHaveBeenCalledWith('/sweets/1', updateData)
      expect(result).toEqual(mockResponse.data)
    })
  })

  describe('deleteSweet', () => {
    it('should delete a sweet successfully', async () => {
      const mockResponse = {
        data: { message: 'Sweet deleted successfully' },
      }

      api.delete.mockResolvedValue(mockResponse)

      const result = await sweetService.deleteSweet('1')

      expect(api.delete).toHaveBeenCalledWith('/sweets/1')
      expect(result).toEqual(mockResponse.data)
    })
  })

  describe('purchaseSweet', () => {
    it('should purchase a sweet with default quantity', async () => {
      const mockResponse = {
        data: { _id: '1', name: 'Chocolate', quantity: 9 },
      }

      api.post.mockResolvedValue(mockResponse)

      const result = await sweetService.purchaseSweet('1')

      expect(api.post).toHaveBeenCalledWith('/sweets/1/purchase', { quantity: 1 })
      expect(result).toEqual(mockResponse.data)
    })

    it('should purchase a sweet with custom quantity', async () => {
      const mockResponse = {
        data: { _id: '1', name: 'Chocolate', quantity: 5 },
      }

      api.post.mockResolvedValue(mockResponse)

      const result = await sweetService.purchaseSweet('1', 5)

      expect(api.post).toHaveBeenCalledWith('/sweets/1/purchase', { quantity: 5 })
      expect(result).toEqual(mockResponse.data)
    })
  })

  describe('restockSweet', () => {
    it('should restock a sweet successfully', async () => {
      const mockResponse = {
        data: { _id: '1', name: 'Chocolate', quantity: 25 },
      }

      api.post.mockResolvedValue(mockResponse)

      const result = await sweetService.restockSweet('1', 15)

      expect(api.post).toHaveBeenCalledWith('/sweets/1/restock', { quantity: 15 })
      expect(result).toEqual(mockResponse.data)
    })
  })
})



