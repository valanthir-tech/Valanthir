import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { colors } from '@/lib/colors'

interface NavItem {
  id: string
  label: string
  icon: JSX.Element
  path: string
  module: string
  badge?: number
}

interface StaffSidebarProps {
  isCollapsed?: boolean
  onToggleCollapse?: () => void
  isDark?: boolean
}

const allNavItems: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/dinedex/staff-portal',
    module: 'dashboard',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    )
  },
  {
    id: 'tables',
    label: 'Tables',
    path: '/dinedex/staff-portal/tables',
    module: 'tables',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    )
  },
  {
    id: 'orders',
    label: 'Orders',
    path: '/dinedex/staff-portal/orders',
    module: 'orders',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    )
  },
  {
    id: 'kot',
    label: 'Kitchen',
    path: '/dinedex/staff-portal/kitchen',
    module: 'kot',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    )
  },
  {
    id: 'billing',
    label: 'Billing',
    path: '/dinedex/staff-portal/billing',
    module: 'billing',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    )
  },
  {
    id: 'payments',
    label: 'Payments',
    path: '/dinedex/staff-portal/payments',
    module: 'payments',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    )
  },
  {
    id: 'delivery',
    label: 'Delivery',
    path: '/dinedex/staff-portal/delivery',
    module: 'delivery',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
      </svg>
    )
  },
  {
    id: 'inventory',
    label: 'Inventory',
    path: '/dinedex/staff-portal/inventory',
    module: 'inventory',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    )
  },
  // Staff management - only show if user has permission
  // Note: Route not yet implemented, comment out for now
  // {
  //   id: 'staff',
  //   label: 'Staff',
  //   path: '/dinedex/staff-portal/manage-staff',
  //   module: 'staff',
  //   icon: (
  //     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
  //       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  //     </svg>
  //   )
  // },
  {
    id: 'customers',
    label: 'Customers',
    path: '/dinedex/staff-portal/customers',
    module: 'customers',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    )
  },
  {
    id: 'reports',
    label: 'Reports',
    path: '/dinedex/staff-portal/reports',
    module: 'reports',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    )
  },
  {
    id: 'menu',
    label: 'Menu',
    path: '/dinedex/staff-portal/menu',
    module: 'menu_items', // Will check for menu_items, menu_categories, or menu_addons
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    )
  },
  {
    id: 'finance',
    label: 'Finance',
    path: '/dinedex/staff-portal/finance',
    module: 'finance',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )
  }
]

/**
 * Desktop Sidebar Navigation
 * Full-featured sidebar for desktop devices
 */
export default function StaffSidebar({ isCollapsed = false, onToggleCollapse, isDark = false }: StaffSidebarProps) {
  const location = useLocation()
  const { canView, currentStaff } = useSupabaseAuth()
  const [localCollapsed, setLocalCollapsed] = useState(isCollapsed)

  const collapsed = onToggleCollapse ? isCollapsed : localCollapsed
  const toggleCollapse = onToggleCollapse || (() => setLocalCollapsed(!localCollapsed))

  // Filter nav items based on database permissions
  // Always show Dashboard, filter others by permissions
  const navItems = allNavItems.filter(item => {
    if (item.id === 'dashboard') return true
    
    // Special handling for menu - check if user has any menu module permission
    if (item.id === 'menu') {
      return canView('menu_items') || canView('menu_categories') || canView('menu_addons')
    }
    
    // For all other items, check the module permission
    return canView(item.module)
  })

  const roleName = currentStaff?.role?.name || 'Staff'
  
  // Get role initials (first letter of each word, max 2 letters)
  const getRoleInitials = (role: string): string => {
    if (!role) return 'S'
    const words = role.trim().split(/\s+/)
    if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase()
    }
    return (words[0][0] + words[words.length - 1][0]).toUpperCase()
  }
  
  const roleInitials = getRoleInitials(roleName)

  return (
    <aside className={`
      hidden md:block
      fixed left-0 top-0 h-full
      transition-all duration-300 z-40
      ${collapsed ? 'w-20' : 'w-64'}
      bg-white border-r border-gray-200 text-gray-900
    `}>
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 ${colors.gradient.primary} rounded-lg flex items-center justify-center`}>
              <span className="text-white font-bold text-sm">{roleInitials}</span>
            </div>
            <div>
              <h1 className="font-bold text-gray-900">DineDex</h1>
              <p className="text-xs capitalize text-gray-500">{roleName}</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className={`w-8 h-8 ${colors.gradient.primary} rounded-lg flex items-center justify-center mx-auto`}>
            <span className="text-white font-bold text-sm">{roleInitials}</span>
          </div>
        )}
        <button
          onClick={toggleCollapse}
          className="p-2 rounded-lg transition-colors hover:bg-gray-100"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {collapsed ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            )}
          </svg>
        </button>
      </div>

      {/* Navigation */}
      <nav
        className={`
          p-2 mt-2 h-[calc(100vh-5rem)]
          ${collapsed ? 'overflow-hidden' : 'overflow-y-auto'}
        `}
      >
        {navItems.map(item => {
          // Special handling for dashboard - match exact path or staff-portal root
          const isActive = item.id === 'dashboard' 
            ? (location.pathname === item.path || location.pathname === '/dinedex/staff-portal/')
            : (location.pathname === item.path || 
               (item.path !== '/staff' && location.pathname.startsWith(item.path)))
          
          return (
            <Link
              key={item.id}
              to={item.path}
              className={`
                flex items-center gap-3 px-3 py-3 rounded-lg mb-1
                transition-all group relative
                ${isActive
                  ? 'bg-orange-50 text-orange-600 shadow-sm'
                  : 'text-gray-700 hover:bg-gray-100'
                }
                ${collapsed ? 'justify-center' : ''}
              `}
              title={collapsed ? item.label : undefined}
            >
              <div className={`flex-shrink-0 ${isActive ? 'scale-110' : ''} transition-transform`}>
                {item.icon}
              </div>
              {!collapsed && (
                <>
                  <span className="font-medium flex-1">{item.label}</span>
                  {item.badge && (
                    <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
              
              {/* Tooltip for collapsed state */}
              {collapsed && (
                <div className="
                  absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg
                  opacity-0 invisible group-hover:opacity-100 group-hover:visible
                  transition-all whitespace-nowrap z-50 pointer-events-none
                ">
                  {item.label}
                  <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
                </div>
              )}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
