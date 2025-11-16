import { useState, useEffect } from 'react'
import { sweetService } from '@/services/sweetService'
import useAuthStore from '@/store/authStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ShoppingCart, Plus, Edit, Trash2, Package } from 'lucide-react'
import AddSweetDialog from './AddSweetDialog'
import EditSweetDialog from './EditSweetDialog'
import RestockDialog from './RestockDialog'

export default function Dashboard() {
  const [sweets, setSweets] = useState([])
  const [filteredSweets, setFilteredSweets] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchName, setSearchName] = useState('')
  const [searchCategory, setSearchCategory] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [restockDialogOpen, setRestockDialogOpen] = useState(false)
  const [selectedSweet, setSelectedSweet] = useState(null)
  const user = useAuthStore((state) => state.user)
  const isAdmin = useAuthStore((state) => state.isAdmin())

  useEffect(() => {
    loadSweets()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [sweets, searchName, searchCategory, minPrice, maxPrice])

  const loadSweets = async () => {
    try {
      setLoading(true)
      const data = await sweetService.getAllSweets()
      setSweets(data)
    } catch (error) {
      console.error('Failed to load sweets:', error)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = async () => {
    try {
      const params = {}
      if (searchName) params.name = searchName
      if (searchCategory) params.category = searchCategory
      if (minPrice) params.minPrice = minPrice
      if (maxPrice) params.maxPrice = maxPrice

      if (Object.keys(params).length > 0) {
        const data = await sweetService.searchSweets(params)
        setFilteredSweets(data)
      } else {
        setFilteredSweets(sweets)
      }
    } catch (error) {
      console.error('Failed to search sweets:', error)
      setFilteredSweets(sweets)
    }
  }

  const handlePurchase = async (sweetId) => {
    try {
      await sweetService.purchaseSweet(sweetId, 1)
      await loadSweets()
    } catch (error) {
      alert(error.response?.data?.message || 'Purchase failed')
    }
  }

  const handleDelete = async (sweetId) => {
    if (!confirm('Are you sure you want to delete this sweet?')) return

    try {
      await sweetService.deleteSweet(sweetId)
      await loadSweets()
    } catch (error) {
      alert(error.response?.data?.message || 'Delete failed')
    }
  }

  const handleAddSuccess = () => {
    setAddDialogOpen(false)
    loadSweets()
  }

  const handleEditSuccess = () => {
    setEditDialogOpen(false)
    setSelectedSweet(null)
    loadSweets()
  }

  const handleRestockSuccess = () => {
    setRestockDialogOpen(false)
    setSelectedSweet(null)
    loadSweets()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading sweets...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Sweet Shop</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.name}! {isAdmin && '(Admin)'}
          </p>
        </div>

        {/* Search and Filter Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Search & Filter</CardTitle>
            <CardDescription>Find your favorite sweets</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Input
                  placeholder="Search by name..."
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                />
              </div>
              <div>
                <Input
                  placeholder="Category..."
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                />
              </div>
              <div>
                <Input
                  type="number"
                  placeholder="Min price..."
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </div>
              <div>
                <Input
                  type="number"
                  placeholder="Max price..."
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Admin Actions */}
        {isAdmin && (
          <div className="mb-6">
            <Button onClick={() => setAddDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add New Sweet
            </Button>
          </div>
        )}

        {/* Sweets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredSweets.map((sweet) => (
            <Card key={sweet._id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="text-xl">{sweet.name}</CardTitle>
                <CardDescription>{sweet.category}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-primary">
                      ${sweet.price.toFixed(2)}
                    </span>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Package className="h-4 w-4" />
                      <span>{sweet.quantity} in stock</span>
                    </div>
                  </div>
                </div>
              </CardContent>
              <div className="p-6 pt-0 space-y-2">
                <Button
                  className="w-full"
                  onClick={() => handlePurchase(sweet._id)}
                  disabled={sweet.quantity === 0}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  {sweet.quantity === 0 ? 'Out of Stock' : 'Purchase'}
                </Button>
                {isAdmin && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setSelectedSweet(sweet)
                        setEditDialogOpen(true)
                      }}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setSelectedSweet(sweet)
                        setRestockDialogOpen(true)
                      }}
                    >
                      <Package className="h-4 w-4 mr-2" />
                      Restock
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleDelete(sweet._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>

        {filteredSweets.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No sweets found</p>
          </div>
        )}
      </div>

      {/* Dialogs */}
      <AddSweetDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} onSuccess={handleAddSuccess} />
      {selectedSweet && (
        <>
          <EditSweetDialog
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            sweet={selectedSweet}
            onSuccess={handleEditSuccess}
          />
          <RestockDialog
            open={restockDialogOpen}
            onOpenChange={setRestockDialogOpen}
            sweet={selectedSweet}
            onSuccess={handleRestockSuccess}
          />
        </>
      )}
    </div>
  )
}

