import { useNavigate, useParams } from 'react-router-dom'
import { useState, useMemo } from 'react'
import { useProducts, useTenants, type Tenant } from '@/hooks/api'
import LoadingFallback from '@/components/LoadingFallback'

const Products = () => {
  const navigate = useNavigate()
  const { product } = useParams()
  const [expandedTenant, setExpandedTenant] = useState<string | null>(null)

  const { products, isLoading, error } = useProducts()
  const { tenants, isLoading: tenantsLoading } = useTenants()

  // Filter tenants for the selected product based on subscription
  const productTenants = useMemo(() => {
    if (!product || !tenants) return []
    // For now, all tenants are DineDex tenants since it's the main product
    // In real implementation, filter by subscription product
    if (product === 'DineDex' || product.toLowerCase() === 'dinedex') {
      return tenants
    }
    return []
  }, [product, tenants])

  const currentProduct = products.find(p => 
    p.name.toLowerCase() === product?.toLowerCase() || 
    p.id === product
  )

  const getRoleBadgeColor = (role: string) => {
    const colors: { [key: string]: string } = {
      Manager: 'bg-purple-100 text-purple-700',
      Owner: 'bg-orange-100 text-orange-700',
      Admin: 'bg-red-100 text-red-700',
      Chef: 'bg-orange-100 text-orange-700',
      Waiter: 'bg-blue-100 text-blue-700',
      Cashier: 'bg-green-100 text-green-700',
      Staff: 'bg-cyan-100 text-cyan-700',
    }
    return colors[role] || 'bg-gray-100 text-gray-700'
  }

  const getProductIcon = (name: string) => {
    const icons: { [key: string]: string } = {
      dinedex: '🍽️',
      DineDex: '🍽️',
      inventoriq: '📦',
      InventorIQ: '📦',
      clientconnect: '🤝',
      ClientConnect: '🤝',
    }
    return icons[name] || '📦'
  }

  const getProductColor = (name: string) => {
    const colors: { [key: string]: string } = {
      dinedex: 'from-orange-500 to-orange-600',
      DineDex: 'from-orange-500 to-orange-600',
      inventoriq: 'from-blue-500 to-blue-600',
      InventorIQ: 'from-blue-500 to-blue-600',
      clientconnect: 'from-purple-500 to-purple-600',
      ClientConnect: 'from-purple-500 to-purple-600',
    }
    return colors[name] || 'from-gray-500 to-gray-600'
  }

  const formatCurrency = (amount: number) => {
    return `Rs. ${amount.toLocaleString()}`
  }

  if (isLoading) {
    return <LoadingFallback />
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load products</h3>
        <p className="text-gray-600">{error.message}</p>
      </div>
    )
  }

  return (
    <>
      {!product ? (
        // Products Grid View - MOBILE OPTIMIZED
        <div className="p-4 md:p-6 lg:p-8">
          <div className="mb-4 md:mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Products</h1>
            <p className="text-sm md:text-base text-gray-600 mt-1">Manage and monitor all SaaS products</p>
          </div>
          
          {/* Mobile: 1 column, Tablet: 2 columns, Desktop: 3 columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {products.map((prod) => (
              <div 
                key={prod.id} 
                onClick={() => navigate(`/admin/products/${prod.name}`)}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden active:scale-95 transition-all cursor-pointer shadow-sm hover:shadow-lg"
              >
                {/* Gradient Header with Icon */}
                <div className={`h-28 md:h-32 bg-gradient-to-br ${getProductColor(prod.name)} flex items-center justify-center text-5xl md:text-6xl relative`}>
                  {prod.icon_url ? <img src={prod.icon_url} alt={prod.name} className="w-16 h-16" /> : getProductIcon(prod.name)}
                  <div className="absolute top-2 right-2 bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                  {!prod.is_active && (
                    <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                      Inactive
                    </div>
                  )}
                </div>
                
                {/* Card Content */}
                <div className="p-4 md:p-6">
                  <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-1">{prod.name}</h3>
                  <p className="text-gray-600 text-xs md:text-sm mb-4 line-clamp-2">{prod.description || 'No description available'}</p>
                  
                  {/* Stats Row */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Tenants</div>
                        <div className="text-base md:text-lg font-bold text-gray-900">{prod.tenant_count}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500">Revenue</div>
                      <div className="text-sm md:text-base font-bold text-green-600">{formatCurrency(prod.monthly_revenue)}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {products.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <p className="text-gray-600">No products found.</p>
            </div>
          )}
        </div>
      ) : (
        // Product Detail View with Tenants & Users - MOBILE OPTIMIZED
        <div className="p-4 md:p-6 lg:p-8">
          {/* Header with Back Button */}
          <div className="mb-4 md:mb-6">
            <button
              onClick={() => navigate('/admin/products')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-3 active:scale-95 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm md:text-base font-medium">Back to Products</span>
            </button>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              {currentProduct?.name || product}
            </h1>
            <p className="text-sm md:text-base text-gray-600 mt-1">
              {currentProduct?.description || 'Product details and tenant management'}
            </p>
          </div>

          {tenantsLoading ? (
            <LoadingFallback />
          ) : (
            <>
              {/* Stats Cards - Mobile 3 columns */}
              <div className="grid grid-cols-3 gap-3 md:gap-6 mb-6 md:mb-8">
                <div className="bg-white rounded-xl p-3 md:p-6 border border-gray-200 shadow-sm active:scale-95 transition-all">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-4 h-4 md:w-5 md:h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div className="text-xs md:text-sm text-gray-600 text-center mb-1">Tenants</div>
                  <div className="text-xl md:text-3xl font-bold text-gray-900 text-center">{productTenants.length}</div>
                </div>
                <div className="bg-white rounded-xl p-3 md:p-6 border border-gray-200 shadow-sm active:scale-95 transition-all">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-4 h-4 md:w-5 md:h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <div className="text-xs md:text-sm text-gray-600 text-center mb-1">Users</div>
                  <div className="text-xl md:text-3xl font-bold text-gray-900 text-center">
                    {productTenants.reduce((sum: number, t: Tenant) => sum + (t.staff_count || 0), 0)}
                  </div>
                </div>
                <div className="bg-white rounded-xl p-3 md:p-6 border border-green-200 bg-green-50 shadow-sm active:scale-95 transition-all">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-4 h-4 md:w-5 md:h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="text-xs md:text-sm text-green-700 text-center mb-1">Active</div>
                  <div className="text-xl md:text-3xl font-bold text-green-900 text-center">
                    {productTenants.filter((t: Tenant) => t.subscription_status === 'active').length}
                  </div>
                </div>
              </div>

              {/* Tenants List - Mobile Optimized Cards */}
              <div className="space-y-3 md:space-y-4">
                {productTenants.map((tenant: Tenant) => (
                  <div key={tenant.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    {/* Tenant Header - Always Visible */}
                    <button
                      onClick={() => setExpandedTenant(expandedTenant === tenant.id ? null : tenant.id)}
                      className="w-full px-4 md:px-6 py-4 flex items-center justify-between hover:bg-gray-50 active:bg-gray-100 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        {/* Tenant Avatar */}
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-xl flex items-center justify-center text-white font-bold text-lg md:text-xl shadow-md">
                          {tenant.name.charAt(0)}
                        </div>
                        <div className="text-left">
                          <h3 className="text-base md:text-lg font-bold text-gray-900">{tenant.name}</h3>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs md:text-sm text-gray-600">{tenant.staff_count || 0} users</span>
                            <span className={`text-xs font-semibold ${
                              tenant.subscription_status === 'active' ? 'text-green-600' : 'text-gray-500'
                            }`}>
                              • {tenant.subscription_status || 'unknown'}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Expand Icon */}
                      <div className={`transition-transform duration-200 ${expandedTenant === tenant.id ? 'rotate-180' : ''}`}>
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </button>

                    {/* Tenant Details - Expandable */}
                    {expandedTenant === tenant.id && (
                      <div className="border-t border-gray-200 bg-gray-50 p-4 md:p-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <div className="text-xs text-gray-500">Owner</div>
                            <div className="text-sm font-medium text-gray-900">{tenant.owner_name || 'N/A'}</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Email</div>
                            <div className="text-sm font-medium text-gray-900 truncate">{tenant.owner_email || 'N/A'}</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Plan</div>
                            <div className="text-sm font-medium text-gray-900">{tenant.plan_name || 'No Plan'}</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Status</div>
                            <div className={`text-sm font-medium ${tenant.subscription_status === 'active' ? 'text-green-600' : 'text-gray-600'}`}>
                              {tenant.subscription_status === 'active' ? 'Active' : tenant.subscription_status || 'None'}
                            </div>
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex gap-2 pt-3 border-t border-gray-200">
                          <button 
                            onClick={() => navigate(`/admin/tenants/${tenant.id}`)}
                            className="flex-1 px-3 py-2 text-sm text-blue-600 bg-blue-50 rounded-lg active:scale-95 transition-all font-medium"
                          >
                            View Details
                          </button>
                          <button className="px-3 py-2 text-orange-600 bg-orange-50 rounded-lg active:scale-95 transition-all">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Empty State */}
                {productTenants.length === 0 && (
                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <p className="text-gray-600">No tenants found for this product.</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}

export default Products
