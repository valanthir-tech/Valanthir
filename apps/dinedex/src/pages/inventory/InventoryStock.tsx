import { useState } from 'react'

interface StockItem {
  id: string
  name: string
  category: string
  currentStock: number
  unit: string
  minStock: number
  maxStock: number
  costPerUnit: number
  supplier: string
  lastUpdated: string
  status: 'in-stock' | 'low-stock' | 'out-of-stock'
}

const sampleStock: StockItem[] = [
  { id: '1', name: 'Chicken Breast', category: 'Meat', currentStock: 25, unit: 'kg', minStock: 10, maxStock: 50, costPerUnit: 350, supplier: 'Fresh Meats Ltd', lastUpdated: '2024-12-01', status: 'in-stock' },
  { id: '2', name: 'Basmati Rice', category: 'Grains', currentStock: 8, unit: 'kg', minStock: 15, maxStock: 100, costPerUnit: 120, supplier: 'Grain House', lastUpdated: '2024-12-01', status: 'low-stock' },
  { id: '3', name: 'Cooking Oil', category: 'Oils', currentStock: 0, unit: 'ltr', minStock: 5, maxStock: 30, costPerUnit: 180, supplier: 'Oil Express', lastUpdated: '2024-11-30', status: 'out-of-stock' },
  { id: '4', name: 'Tomatoes', category: 'Vegetables', currentStock: 15, unit: 'kg', minStock: 10, maxStock: 40, costPerUnit: 60, supplier: 'Farm Fresh', lastUpdated: '2024-12-02', status: 'in-stock' },
  { id: '5', name: 'Onions', category: 'Vegetables', currentStock: 20, unit: 'kg', minStock: 15, maxStock: 50, costPerUnit: 40, supplier: 'Farm Fresh', lastUpdated: '2024-12-02', status: 'in-stock' },
  { id: '6', name: 'Paneer', category: 'Dairy', currentStock: 5, unit: 'kg', minStock: 8, maxStock: 25, costPerUnit: 320, supplier: 'Dairy Delights', lastUpdated: '2024-12-01', status: 'low-stock' },
  { id: '7', name: 'Mozzarella Cheese', category: 'Dairy', currentStock: 3, unit: 'kg', minStock: 5, maxStock: 20, costPerUnit: 550, supplier: 'Dairy Delights', lastUpdated: '2024-11-30', status: 'low-stock' },
  { id: '8', name: 'All-Purpose Flour', category: 'Grains', currentStock: 30, unit: 'kg', minStock: 20, maxStock: 80, costPerUnit: 55, supplier: 'Grain House', lastUpdated: '2024-12-01', status: 'in-stock' },
]

const InventoryStock = () => {
  const [stock] = useState<StockItem[]>(sampleStock)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')

  const categories = ['all', ...new Set(stock.map(item => item.category))]
  
  const filteredStock = stock.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.supplier.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus
    return matchesSearch && matchesCategory && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in-stock': return 'bg-green-100 text-green-700'
      case 'low-stock': return 'bg-yellow-100 text-yellow-700'
      case 'out-of-stock': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'in-stock': return 'In Stock'
      case 'low-stock': return 'Low Stock'
      case 'out-of-stock': return 'Out of Stock'
      default: return status
    }
  }

  const stockSummary = {
    total: stock.length,
    inStock: stock.filter(i => i.status === 'in-stock').length,
    lowStock: stock.filter(i => i.status === 'low-stock').length,
    outOfStock: stock.filter(i => i.status === 'out-of-stock').length,
    totalValue: stock.reduce((sum, i) => sum + (i.currentStock * i.costPerUnit), 0)
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Inventory Stock</h1>
        <p className="text-gray-500 text-sm mt-1">Manage and track your inventory levels</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Total Items</p>
          <p className="text-2xl font-bold text-gray-900">{stockSummary.total}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <p className="text-sm text-gray-500">In Stock</p>
          <p className="text-2xl font-bold text-green-600">{stockSummary.inStock}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Low Stock</p>
          <p className="text-2xl font-bold text-yellow-600">{stockSummary.lowStock}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Out of Stock</p>
          <p className="text-2xl font-bold text-red-600">{stockSummary.outOfStock}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 col-span-2 md:col-span-1">
          <p className="text-sm text-gray-500">Total Value</p>
          <p className="text-2xl font-bold text-gray-900">Rs. {stockSummary.totalValue.toLocaleString()}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 border border-gray-100 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search items or suppliers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
              />
            </div>
          </div>
          
          {/* Category Filter */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 bg-white"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 bg-white"
          >
            <option value="all">All Status</option>
            <option value="in-stock">In Stock</option>
            <option value="low-stock">Low Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>

          {/* Add Button */}
          <button className="px-4 py-2.5 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Item
          </button>
        </div>
      </div>

      {/* Stock Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Item Name</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Category</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Current Stock</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Min/Max</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Cost/Unit</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Supplier</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Status</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStock.map(item => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-medium text-gray-900">{item.name}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{item.category}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-gray-900">{item.currentStock}</span>
                    <span className="text-gray-500 ml-1">{item.unit}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{item.minStock} / {item.maxStock}</td>
                  <td className="px-4 py-3 text-gray-900">Rs. {item.costPerUnit}</td>
                  <td className="px-4 py-3 text-gray-600">{item.supplier}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                      {getStatusText(item.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button className="p-1.5 text-gray-500 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      <button className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredStock.length === 0 && (
          <div className="text-center py-12">
            <svg className="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-gray-500">No items found</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default InventoryStock
