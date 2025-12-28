import { useState, useEffect } from 'react'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState, CustomSelect, Loader } from '@/components/ui'
import { FilterBar, FilterSelect, FilterSearch } from '@/components/ui/FilterBar'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useExpenses } from '@/hooks/api'
import type { Expense } from '@/lib/database.types'

const Expenses = () => {
  const { currentRestaurant, user } = useSupabaseAuth()
  const toast = useToast()
  const { 
    expenses, 
    isLoading, 
    fetchExpenses, 
    createExpense, 
    updateExpense, 
    updateExpenseStatus,
    deleteExpense,
    getExpenseStats 
  } = useExpenses({
    restaurantId: currentRestaurant?.id || '',
    autoFetch: false
  })

  const [filterCategory, setFilterCategory] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    category: 'supplies',
    description: '',
    amount: '',
    expense_date: new Date().toISOString().split('T')[0],
    payment_method: 'Cash',
    vendor_name: '',
    notes: ''
  })

  // Fetch expenses when restaurant changes
  useEffect(() => {
    if (currentRestaurant?.id) {
      fetchExpenses()
    }
  }, [currentRestaurant?.id, fetchExpenses])

  // Categories matching database constraint
  const categories = ['all', 'rent', 'utilities', 'salary', 'supplies', 'maintenance', 'marketing', 'equipment', 'taxes', 'other']
  
  const stats = getExpenseStats()
  
  const statusTabs = [
    { id: 'all', label: `All (${expenses.length})` },
    { id: 'paid', label: `Paid (${stats.countByStatus.paid || 0})` },
    { id: 'pending', label: `Pending (${stats.countByStatus.pending || 0})` },
    { id: 'approved', label: `Approved (${stats.countByStatus.approved || 0})` },
  ]

  const filteredExpenses = expenses.filter(expense => {
    const categoryMatch = filterCategory === 'all' || expense.category === filterCategory
    const statusMatch = filterStatus === 'all' || expense.status === filterStatus
    const searchMatch = 
      expense.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
      expense.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (expense.vendor_name?.toLowerCase().includes(searchQuery.toLowerCase()))
    return categoryMatch && statusMatch && searchMatch
  })

  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0)
  const paidExpenses = filteredExpenses.filter(e => e.status === 'paid').reduce((sum, exp) => sum + exp.amount, 0)
  const pendingExpenses = filteredExpenses.filter(e => e.status === 'pending').reduce((sum, exp) => sum + exp.amount, 0)

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      paid: 'bg-green-100 text-green-700 border-green-200',
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      approved: 'bg-blue-100 text-blue-700 border-blue-200',
      rejected: 'bg-red-100 text-red-700 border-red-200'
    }
    return styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, JSX.Element> = {
      supplies: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>,
      utilities: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
      salary: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
      maintenance: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
      marketing: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>,
      rent: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>,
      equipment: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" /></svg>,
      taxes: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" /></svg>,
    }
    return icons[category] || <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
  }

  const categoryOptions = categories.map(cat => ({
    value: cat,
    label: cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1)
  }))

  const resetForm = () => {
    setFormData({
      category: 'supplies',
      description: '',
      amount: '',
      expense_date: new Date().toISOString().split('T')[0],
      payment_method: 'Cash',
      vendor_name: '',
      notes: ''
    })
    setEditingExpense(null)
  }

  const handleOpenAddModal = () => {
    resetForm()
    setShowAddModal(true)
  }

  const handleOpenEditModal = (expense: Expense) => {
    setEditingExpense(expense)
    setFormData({
      category: expense.category,
      description: expense.description,
      amount: expense.amount.toString(),
      expense_date: expense.expense_date,
      payment_method: 'Cash', // Default since not in DB
      vendor_name: expense.vendor_name || '',
      notes: expense.notes || ''
    })
    setShowAddModal(true)
  }

  const handleCloseModal = () => {
    setShowAddModal(false)
    resetForm()
  }

  const handleSubmit = async () => {
    if (!currentRestaurant?.id) {
      toast.error('Error', 'No restaurant selected')
      return
    }
    
    if (!formData.description) {
      toast.warning('Validation Error', 'Please enter a description')
      return
    }
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast.warning('Validation Error', 'Please enter a valid amount')
      return
    }

    setIsSubmitting(true)

    try {
      if (editingExpense) {
        // Update existing expense
        const result = await updateExpense(editingExpense.id, {
          category: formData.category,
          description: formData.description,
          amount: parseFloat(formData.amount),
          expense_date: formData.expense_date,
          vendor_name: formData.vendor_name || null,
          notes: formData.notes || null
        })

        if (result.success) {
          toast.success('Expense Updated', `${formData.description} has been updated`)
          handleCloseModal()
        } else {
          toast.error('Update Failed', result.error || 'Failed to update expense')
        }
      } else {
        // Create new expense
        const result = await createExpense({
          restaurant_id: currentRestaurant.id,
          category: formData.category,
          description: formData.description,
          amount: parseFloat(formData.amount),
          expense_date: formData.expense_date,
          vendor_name: formData.vendor_name || null,
          notes: formData.notes || null,
          submitted_by: user?.id || null,
          status: 'pending'
        })

        if (result.success) {
          toast.success('Expense Created', `${formData.description} has been added`)
          handleCloseModal()
        } else {
          toast.error('Create Failed', result.error || 'Failed to create expense')
        }
      }
    } catch (err) {
      toast.error('Error', 'An unexpected error occurred')
      console.error('Error saving expense:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStatusChange = async (expense: Expense, newStatus: 'approved' | 'paid' | 'rejected') => {
    const result = await updateExpenseStatus(expense.id, newStatus, {
      approvedBy: user?.id
    })
    
    if (result.success) {
      const statusMessages: Record<string, string> = {
        approved: 'Expense has been approved',
        paid: 'Expense has been marked as paid',
        rejected: 'Expense has been rejected'
      }
      toast.success('Status Updated', statusMessages[newStatus] || 'Status updated successfully')
    } else {
      toast.error('Update Failed', result.error || 'Failed to update status')
    }
  }

  const handleDelete = async (expenseId: string) => {
    if (confirm('Are you sure you want to delete this expense?')) {
      const result = await deleteExpense(expenseId)
      if (result.success) {
        toast.success('Expense Deleted', 'Expense has been removed')
      } else {
        toast.error('Delete Failed', result.error || 'Failed to delete expense')
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="Expenses Management" subtitle="Track and manage all business expenses">
          <ActionButton
            variant="primary"
            size="md"
            onClick={handleOpenAddModal}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          >
            Add Expense
          </ActionButton>
        </PageHeader>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Total Expenses"
            value={`Rs. ${totalExpenses.toLocaleString()}`}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Paid Expenses"
            value={`Rs. ${paidExpenses.toLocaleString()}`}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
          <StatsCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Pending Expenses"
            value={`Rs. ${pendingExpenses.toLocaleString()}`}
            trend={pendingExpenses > 0 ? 'Requires attention' : undefined}
            trendType="neutral"
            iconBg="bg-gradient-to-br from-yellow-500 to-amber-600"
          />
        </div>

        {/* Status Tabs */}
        <TabGroup tabs={statusTabs} activeTab={filterStatus} onTabChange={setFilterStatus} theme="orange" className="mb-6" />

        {/* Filters */}
        <FilterBar className="mb-6">
          <FilterSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search expenses..."
            className="md:max-w-xs"
          />
          <FilterSelect
            label="Category:"
            value={filterCategory}
            onChange={setFilterCategory}
            options={categoryOptions}
          />
        </FilterBar>

        {/* Loading State */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center py-12">
            <Loader text="Loading expenses..." />
          </div>
        ) : filteredExpenses.length === 0 ? (
          <EmptyState
            icon={<svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
            title="No Expenses Found"
            description={expenses.length === 0 ? "Start tracking your business expenses" : "No expenses match your current filters."}
            actionLabel="Add Expense"
            onAction={handleOpenAddModal}
          />
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Expense</th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Vendor</th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredExpenses.map((expense) => (
                    <tr key={expense.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center text-orange-600">
                            {getCategoryIcon(expense.category)}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{expense.description}</p>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <span className="font-mono text-xs">{expense.id.slice(0, 8)}...</span>
                              <span>·</span>
                              <span>{expense.category}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-lg font-bold text-gray-900">Rs. {expense.amount.toLocaleString()}</span>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {new Date(expense.expense_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-4">
                        {expense.vendor_name ? (
                          <span className="text-sm text-gray-700">{expense.vendor_name}</span>
                        ) : (
                          <span className="text-sm text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(expense.status)}`}>
                          {expense.status.charAt(0).toUpperCase() + expense.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          {expense.status === 'pending' && (
                            <>
                              <button 
                                onClick={() => handleStatusChange(expense, 'approved')}
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                title="Approve"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                              </button>
                              <button 
                                onClick={() => handleStatusChange(expense, 'rejected')}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Reject"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                              </button>
                            </>
                          )}
                          {expense.status === 'approved' && (
                            <button 
                              onClick={() => handleStatusChange(expense, 'paid')}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Mark as Paid"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                            </button>
                          )}
                          <button 
                            onClick={() => handleOpenEditModal(expense)}
                            className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          <button 
                            onClick={() => handleDelete(expense.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Results Count */}
        {filteredExpenses.length > 0 && (
          <div className="mt-4 text-center text-sm text-gray-500">
            Showing <span className="font-bold text-gray-900">{filteredExpenses.length}</span> of {expenses.length} expenses
          </div>
        )}

        {/* Add/Edit Expense Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingExpense ? 'Edit Expense' : 'Add New Expense'}
                </h2>
                <button onClick={handleCloseModal} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <CustomSelect
                    label="Category"
                    value={formData.category}
                    onChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                    options={categories.filter(c => c !== 'all').map(cat => ({ value: cat, label: cat }))}
                    fullWidth
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
                  <input 
                    type="text" 
                    placeholder="Enter expense description" 
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Amount (Rs.) *</label>
                    <input 
                      type="number" 
                      placeholder="0" 
                      value={formData.amount}
                      onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Date *</label>
                    <input 
                      type="date" 
                      value={formData.expense_date}
                      onChange={(e) => setFormData(prev => ({ ...prev, expense_date: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" 
                    />
                  </div>
                </div>
                <div>
                  <CustomSelect
                    label="Payment Method"
                    value={formData.payment_method}
                    onChange={(value) => setFormData(prev => ({ ...prev, payment_method: value }))}
                    options={[
                      { value: 'Cash', label: 'Cash' },
                      { value: 'Bank Transfer', label: 'Bank Transfer' },
                      { value: 'Credit Card', label: 'Credit Card' },
                      { value: 'UPI', label: 'UPI' }
                    ]}
                    fullWidth
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Vendor (Optional)</label>
                  <input 
                    type="text" 
                    placeholder="Enter vendor name" 
                    value={formData.vendor_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, vendor_name: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Notes (Optional)</label>
                  <textarea 
                    placeholder="Additional notes..." 
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 resize-none" 
                  />
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton 
                  variant="primary" 
                  size="lg" 
                  fullWidth 
                  onClick={handleSubmit}
                  disabled={isSubmitting || !formData.description || !formData.amount}
                >
                  {isSubmitting ? 'Saving...' : (editingExpense ? 'Update Expense' : 'Save Expense')}
                </ActionButton>
                <ActionButton variant="outline" size="lg" onClick={handleCloseModal}>Cancel</ActionButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Expenses
