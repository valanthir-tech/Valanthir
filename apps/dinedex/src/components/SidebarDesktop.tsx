import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useAppData } from '@/hooks/useAppData'
import DineDexLogo from '../DineDex.png'

interface MenuItem {
  id: string
  path?: string
  label: string
  icon: JSX.Element
  hasSubmenu?: boolean
  submenu?: { path: string; label: string }[]
  badge?: string | number
}

const SidebarDesktop = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { profile, currentRestaurant, signOut } = useSupabaseAuth()
  const [expandedMenus, setExpandedMenus] = useState<string[]>([])
  
  // Get real counts from database
  const { activeOrders } = useAppData()

  const toggleMenu = (menuName: string) => {
    setExpandedMenus(prev =>
      prev.includes(menuName) ? prev.filter(m => m !== menuName) : [...prev, menuName]
    )
  }

  const isActive = (path: string) => location.pathname === path
  
  const isSubmenuActive = (submenu: { path: string; label: string }[]) => {
    return submenu?.some(sub => location.pathname === sub.path)
  }

  const shouldExpand = (item: MenuItem) => {
    if (!item.submenu) return false
    return expandedMenus.includes(item.label) || isSubmenuActive(item.submenu)
  }

  const isParentActive = (item: MenuItem) => {
    if (item.path && isActive(item.path)) return true
    if (item.submenu) return item.submenu.some(sub => isActive(sub.path))
    return false
  }

  const menuItems: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      path: '/dinedex/dashboard',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      )
    },
    {
      id: 'ai-insights',
      label: 'AI Insights',
      path: '/dinedex/ai-insights',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      )
    },
    {
      id: 'orders',
      label: 'Orders',
      path: '/dinedex/orders',
      badge: activeOrders.length > 0 ? activeOrders.length : undefined,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      )
    },
    {
      id: 'notifications',
      label: 'Notifications',
      path: '/dinedex/notification',
      // Notifications badge will be added when notification system is implemented
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      )
    },
    {
      id: 'menu',
      label: 'Menu',
      hasSubmenu: true,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      submenu: [
        { label: 'All Items', path: '/dinedex/menu' },
        { label: 'Categories', path: '/dinedex/menu/categories' },
        { label: 'Add-ons', path: '/dinedex/menu/addons' },
      ]
    },
    {
      id: 'services',
      label: 'Services',
      hasSubmenu: true,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      submenu: [
        { label: 'Dine-In', path: '/dinedex/services/dine-in' },
        { label: 'Takeaway', path: '/dinedex/services/takeaway' },
        { label: 'Delivery', path: '/dinedex/services/delivery' },
        { label: 'Reservation', path: '/dinedex/services/reservation' },
        { label: 'Link', path: '/dinedex/services/restro-link' },
      ]
    },
    {
      id: 'tables',
      label: 'Table & Space',
      hasSubmenu: true,
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 297 297">
          <path d="M181.115,236.463h-22.731V125.768h87.963c5.458,0,9.884-4.425,9.884-9.883V66.961c0-5.458-4.426-9.884-9.884-9.884H50.653 c-5.458,0-9.884,4.426-9.884,9.884v48.924c0,5.458,4.426,9.883,9.884,9.883h87.963v110.695h-22.731 c-5.459,0-9.884,4.426-9.884,9.884c0,5.458,4.425,9.884,9.884,9.884h65.23c5.458,0,9.884-4.426,9.884-9.884 C190.999,240.889,186.573,236.463,181.115,236.463z M60.536,76.845h175.928v29.156H60.536V76.845z"/>
          <path d="M0,246.347c0,5.458,4.426,9.884,9.884,9.884s9.883-4.426,9.883-9.884v-55.348h61.772v55.348 c0,5.458,4.426,9.884,9.884,9.884c5.458,0,9.883-4.426,9.883-9.884V148.5c0-5.458-4.425-9.884-9.883-9.884H19.767V50.653 c0-5.458-4.425-9.884-9.883-9.884S0,45.195,0,50.653V246.347z M19.767,158.384h61.772v12.849H19.767V158.384z"/>
          <path d="M195.693,246.347c0,5.458,4.426,9.884,9.884,9.884c5.458,0,9.884-4.426,9.884-9.884v-55.348h61.772v55.348 c0,5.458,4.425,9.884,9.883,9.884c5.458,0,9.884-4.426,9.884-9.884V50.653c0-5.458-4.426-9.884-9.884-9.884 c-5.458,0-9.883,4.426-9.883,9.884v87.963h-71.656c-5.458,0-9.884,4.426-9.884,9.884V246.347z M215.461,171.232v-12.849h61.772 v12.849H215.461z"/>
        </svg>
      ),
      submenu: [
        { label: 'Tables', path: '/dinedex/tables' },
        { label: 'Space Management', path: '/dinedex/tables/space' },
        { label: 'QR Codes', path: '/dinedex/tables/qr-codes' },
      ]
    },
    {
      id: 'finance',
      label: 'Finance',
      hasSubmenu: true,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      submenu: [
        { label: 'Overview', path: '/dinedex/analytics' },
        { label: 'Day Book', path: '/dinedex/finance/daybook' },
        { label: 'Transactions', path: '/dinedex/finance/transactions' },
        { label: 'Sales & Purchase', path: '/dinedex/finance/sales-purchase' },
        { label: 'Payments', path: '/dinedex/finance/payments' },
        { label: 'Journal Voucher', path: '/dinedex/finance/journal-voucher' },
        { label: 'Income & Expenses', path: '/dinedex/finance/expenses' }
      ]
    },
    {
      id: 'inventory',
      label: 'Inventory',
      hasSubmenu: true,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      submenu: [
        { label: 'Inventory', path: '/dinedex/inventory/overall' },
        { label: 'Suppliers', path: '/dinedex/inventory/suppliers' },
        { label: 'Purchase Orders', path: '/dinedex/inventory/orders' },
      ]
    },
    {
      id: 'customer',
      label: 'Customers',
      path: '/dinedex/customer',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      )
    },
    {
      id: 'staff',
      label: 'Staff',
      path: '/dinedex/staff',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )
    },
    {
      id: 'kot',
      label: 'KOT',
      path: '/dinedex/kot',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    {
      id: 'settings',
      label: 'Settings',
      path: '/dinedex/settings',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      )
    },
  ]

  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      await signOut()
      navigate('/dinedex/login')
    }
  }

  return (
    <>
      {/* Sidebar - Desktop Only (Mobile uses BottomNavigation) */}
      <div className="hidden md:flex fixed h-screen bg-white text-gray-900 shadow-xl flex-col border-r border-gray-200 z-50 w-64 left-0 top-0">
        {/* Header - Hidden on mobile since we have mobile header */}
        <div className="p-4 md:p-6 border-b border-gray-200 hidden md:block">
          <Link to="/dinedex/dashboard" className="flex items-center justify-center mb-4 group">
            <img 
              src={DineDexLogo} 
              alt="DineDex" 
              className="h-10 sm:h-12 w-auto object-contain transition-all duration-300 group-hover:opacity-80 group-hover:scale-105"
              style={{ 
                imageRendering: 'crisp-edges',
                maxWidth: 'none'
              }}
            />
          </Link>
          
          {/* Restaurant Status - Like SuperAdmin system status */}
          <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-lg p-3 border border-orange-200">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <div>
                <div className="font-semibold text-sm text-orange-900">
                  {currentRestaurant?.name || 'TestRestro'}
                </div>
                <div className="text-xs text-orange-700">Premium Plan • Active</div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-thin scrollbar-thumb-gray-300">
          {menuItems.map((item) => (
            <div key={item.id}>
              {!item.hasSubmenu ? (
                <Link
                  to={item.path!}
                  className={`flex items-center justify-between px-4 py-3 mb-1.5 rounded-lg transition-all duration-200 group ${
                    isActive(item.path!)
                      ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white font-semibold shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100 hover:shadow-sm hover:pl-5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`transition-all duration-200 ${isActive(item.path!) ? 'scale-110' : 'group-hover:scale-105'}`}>
                      {item.icon}
                    </div>
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold transition-all ${
                      isActive(item.path!) 
                        ? 'bg-white text-orange-600' 
                        : 'bg-red-100 text-red-600 group-hover:bg-red-200'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              ) : (
                <div>
                  <button
                    onClick={() => toggleMenu(item.label)}
                    className={`w-full flex items-center justify-between px-4 py-3 mb-1.5 rounded-lg transition-all duration-200 group ${
                      isParentActive(item)
                        ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white font-semibold shadow-lg'
                        : 'text-gray-700 hover:bg-gray-100 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div>{item.icon}</div>
                      <span className="text-sm font-medium">{item.label}</span>
                    </div>
                    <svg 
                      className={`w-4 h-4 transition-transform duration-300 ${shouldExpand(item) ? 'rotate-180' : ''}`} 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {/* Submenu - Animated */}
                  <div className={`overflow-hidden transition-all duration-300 ${
                    shouldExpand(item) ? 'max-h-96 mb-2 opacity-100' : 'max-h-0 opacity-0'
                  }`}>
                    <div className="ml-4 pl-4 border-l-2 border-orange-200 space-y-1 py-1">
                      {item.submenu?.map((subItem) => (
                        <Link
                          key={subItem.path}
                          to={subItem.path}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                            isActive(subItem.path)
                              ? 'bg-orange-100 text-orange-700 font-semibold shadow-sm'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 hover:pl-4'
                          }`}
                        >
                          <div className={`w-1.5 h-1.5 rounded-full transition-all ${
                            isActive(subItem.path) ? 'bg-orange-600 w-2 h-2' : 'bg-gray-400'
                          }`} />
                          {subItem.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* User Profile - Same style as SuperAdmin */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2 md:gap-3 group">
            <div className="w-11 h-11 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center font-bold text-white shadow-md">
              {profile?.full_name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-gray-900 truncate">{profile?.full_name || 'Restaurant Owner'}</div>
              <div className="text-xs text-gray-600">Owner</div>
            </div>
            <button 
              onClick={handleLogout} 
              className="p-2 hover:bg-red-50 rounded-lg transition-all group/logout" 
              title="Logout"
            >
              <svg className="w-5 h-5 text-gray-600 group-hover/logout:text-red-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default SidebarDesktop

