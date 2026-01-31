import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useSuperAdminAuth } from '@/contexts/SuperAdminAuthContext'
import { useAdminNotifications } from '@/hooks/api/useAdminNotifications'

interface MenuItem {
  id?: string
  path?: string
  label: string
  icon: JSX.Element
  hasSubmenu?: boolean
  submenu?: { path: string; label: string }[]
  children?: { path: string; label: string }[]
  badge?: string | number
}

interface SidebarProps {
  menuItems: MenuItem[]
  logo: {
    letter: string
    title: string
    subtitle: string
    gradient: string
  }
  user: {
    name: string
    role: string
    avatar?: string
  }
  onLogout: () => void
  enableMobile?: boolean
  theme?: {
    primary: string
    secondary: string
  }
}

const UnifiedSidebar = ({
  menuItems,
  logo,
  user,
  onLogout,
  enableMobile = false,
  theme = { primary: 'brand-primary', secondary: 'brand-secondary' }
}: SidebarProps) => {
  const location = useLocation()
  const [expandedMenus, setExpandedMenus] = useState<string[]>([])
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [location.pathname])

  const toggleMenu = (menuName: string) => {
    setExpandedMenus(prev =>
      prev.includes(menuName) ? prev.filter(m => m !== menuName) : [...prev, menuName]
    )
  }

  const isSubmenuActive = (submenu: any[]) => {
    return submenu?.some((sub: any) => location.pathname === sub.path)
  }

  const shouldExpand = (item: MenuItem) => {
    if (!item.submenu && !item.children) return false
    const submenu = item.submenu || item.children || []
    return expandedMenus.includes(item.label) || isSubmenuActive(submenu)
  }

  const isActive = (path: string) => location.pathname === path
  const isParentActive = (item: MenuItem) => {
    if (isActive(item.path!)) return true
    if (item.submenu) return item.submenu.some((sub: any) => isActive(sub.path))
    if (item.children) return item.children.some((child: any) => isActive(child.path))
    return false
  }

  return (
    <>
      {/* Mobile Header */}
      {enableMobile && (
        <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50 px-4 py-3 flex items-center justify-between">
          <Link to={menuItems[0]?.path || '/'} className="flex items-center gap-2">
            <div className={`w-10 h-10 bg-gradient-to-br from-${theme.primary} to-${theme.secondary} rounded-lg flex items-center justify-center shadow-md`}>
              <span className="text-xl font-black text-white">{logo.letter}</span>
            </div>
            <h1 className="text-lg font-bold text-gray-900">{logo.title}</h1>
          </Link>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 hover:bg-gray-100 rounded-lg transition-all">
            {isMobileMenuOpen ? (
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            ) : (
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            )}
          </button>
        </div>
      )}

      {/* Mobile Overlay */}
      {enableMobile && isMobileMenuOpen && <div className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40 top-14" onClick={() => setIsMobileMenuOpen(false)} />}

      {/* Sidebar */}
      <div className={`fixed h-screen bg-white text-gray-900 shadow-lg flex flex-col border-r border-gray-200 z-50 transition-transform duration-300 w-64 md:left-0 md:top-0 ${enableMobile ? (isMobileMenuOpen ? 'left-0 top-14' : '-left-64 top-14 md:left-0 md:top-0') : 'left-0 top-0'}`}>
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200 hidden md:block">
          <Link to={menuItems[0]?.path || '/'} className="flex items-center gap-3 mb-4 group">
            <div className={`w-12 h-12 bg-gradient-to-br from-${theme.primary} to-${theme.secondary} rounded-lg flex items-center justify-center shadow-md transform group-hover:scale-105 transition-transform`}>
              <span className="text-2xl font-black text-white">{logo.letter}</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">{logo.title}</h1>
              <p className="text-xs text-gray-500">{logo.subtitle}</p>
            </div>
          </Link>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3 border border-green-200">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <div>
                <div className="font-semibold text-sm text-green-900">All Systems Operational</div>
                <div className="text-xs text-green-700">99.9% Uptime</div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-thin scrollbar-thumb-gray-300">
          {menuItems.map((item) => (
            <div key={item.id || item.path}>
              {!item.hasSubmenu && !item.children ? (
                <Link to={item.path!} onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center justify-between px-4 py-3 mb-1.5 rounded-lg transition-all duration-200 group ${isActive(item.path!) ? `bg-${theme.primary} text-white font-semibold shadow-md` : 'text-gray-700 hover:bg-gray-100 hover:shadow-sm hover:pl-5'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`transition-all duration-200 ${isActive(item.path!) ? 'scale-110' : 'group-hover:scale-105'}`}>{item.icon}</div>
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                  {item.badge && <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold transition-all ${isActive(item.path!) ? 'bg-white text-brand-primary' : 'bg-red-100 text-red-600 group-hover:bg-red-200'}`}>{item.badge}</span>}
                </Link>
              ) : (
                <div>
                  <button onClick={() => toggleMenu(item.label)} className={`w-full flex items-center justify-between px-4 py-3 mb-1.5 rounded-lg transition-all duration-200 group ${isParentActive(item) ? `bg-${theme.primary} text-white font-semibold shadow-md` : 'text-gray-700 hover:bg-gray-100 hover:shadow-sm'}`}>
                    <div className="flex items-center gap-3">
                      <div>{item.icon}</div>
                      <span className="text-sm font-medium">{item.label}</span>
                    </div>
                    <svg className={`w-4 h-4 transition-transform duration-300 ${shouldExpand(item) ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  </button>
                  <div className={`overflow-hidden transition-all duration-300 ${shouldExpand(item) ? 'max-h-96 mb-2 opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="ml-4 pl-4 border-l-2 border-gray-200 space-y-1 py-1">
                      {(item.submenu || item.children)?.map((subItem) => (
                        <Link key={subItem.path} to={subItem.path} onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${isActive(subItem.path) ? `bg-blue-100 text-${theme.primary} font-semibold shadow-sm` : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 hover:pl-4'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full transition-all ${isActive(subItem.path) ? `bg-${theme.primary} w-2 h-2` : 'bg-gray-400'}`} />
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

        {/* User Profile */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2 md:gap-3 group">
            <div className={`w-11 h-11 bg-gradient-to-br from-${theme.primary} to-${theme.secondary} rounded-full flex items-center justify-center font-bold text-white shadow-md`}>
              {user.avatar || user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="font-semibold text-sm text-gray-900">{user.name}</div>
              <div className="text-xs text-gray-600">{user.role}</div>
            </div>
            <button onClick={onLogout} className="p-2 hover:bg-red-50 rounded-lg transition-all group" title="Logout">
              <svg className="w-5 h-5 text-gray-600 group-hover:text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

// SuperAdmin Sidebar
const SuperAdminSidebar = () => {
  const navigate = useNavigate()
  const { profile, signOut } = useSuperAdminAuth()
  const { unreadCount } = useAdminNotifications() // Added hook

  const navItems: MenuItem[] = [
    { path: '/dashboard', label: 'Dashboard', icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>) },
    { path: '/tenants', label: 'Tenant Management', icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>), hasSubmenu: true, submenu: [{ path: '/tenants', label: 'All Tenants' }, { path: '/tenants/active', label: 'Active' }, { path: '/tenants/trial', label: 'Trial' }, { path: '/tenants/suspended', label: 'Suspended' }, { path: '/tenants/onboarding', label: 'Onboarding' }] },
    { path: '/subscriptions', label: 'Subscriptions', icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138z" /></svg>), hasSubmenu: true, submenu: [{ path: '/subscriptions', label: 'All Subscriptions' }, { path: '/subscriptions/active', label: 'Active' }, { path: '/subscriptions/expired', label: 'Expired' }, { path: '/subscriptions/pending_approval', label: 'Pending Approval' }, { path: '/subscriptions/pending_payment', label: 'Awaiting Payment' }, { path: '/plans', label: 'Manage Plans' }] },
    { path: '/products', label: 'Products', icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>) },
    { path: '/revenue', label: 'Revenue & Finance', icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>), hasSubmenu: true, submenu: [{ path: '/revenue', label: 'Overview' }, { path: '/revenue/transactions', label: 'Transactions' }, { path: '/revenue/reports', label: 'Reports' }, { path: '/revenue/payouts', label: 'Payouts' }] },
    { path: '/analytics', label: 'Analytics', icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>) },
    { path: '/staff', label: 'My Staff', icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>), hasSubmenu: true, submenu: [{ path: '/staff', label: 'All Staff' }, { path: '/staff/roles', label: 'Roles & Permissions' }, { path: '/staff/tasks', label: 'Task Management' }] },
    { path: '/notifications', label: 'Notifications', icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>), badge: unreadCount > 0 ? unreadCount : undefined },
    { path: '/settings', label: 'Settings', icon: (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>) }
  ]

  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      await signOut()
      navigate('/login')
    }
  }

  return (
    <UnifiedSidebar
      menuItems={navItems}
      logo={{
        letter: 'S',
        title: 'Super Admin',
        subtitle: 'Platform Control',
        gradient: 'from-brand-primary to-brand-secondary'
      }}
      user={{
        name: profile?.fullName || 'Admin User',
        role: 'Super Admin'
      }}
      onLogout={handleLogout}
      enableMobile={true}
    />
  )
}

export default SuperAdminSidebar
