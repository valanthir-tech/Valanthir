import { ReactNode, useState } from 'react'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { colors } from '@/lib/colors'
import StaffSidebar from './StaffSidebar'
import StaffBottomNav from './StaffBottomNav'

interface StaffLayoutProps {
  children: ReactNode
}

/**
 * Staff Layout Component
 */
export default function StaffLayout({ children }: StaffLayoutProps) {
  const { currentStaff } = useSupabaseAuth()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  
  // Get staff role name from database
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
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <StaffSidebar 
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        isDark={false}
      />

      {/* Main Content Area */}
      <main className={`
        transition-all duration-300
        pb-20 md:pb-0
        ${sidebarCollapsed ? 'md:ml-20' : 'md:ml-64'}
        bg-gray-50
      `}>
        {/* Top Bar (Mobile) */}
        <div className="md:hidden sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${colors.gradient.primary} rounded-lg flex items-center justify-center`}>
                <span className="text-white font-bold text-sm">{roleInitials}</span>
              </div>
              <div>
                <h1 className="font-bold text-gray-900">DineDex</h1>
                <p className="text-xs text-gray-500 capitalize">{roleName}</p>
              </div>
            </div>
            
            {/* Notifications */}
            <button className="relative p-2 hover:bg-gray-100 rounded-lg">
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
          </div>
        </div>

        {/* Page Content */}
        <div className="min-h-[calc(100vh-4rem)] md:min-h-screen">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <StaffBottomNav />
    </div>
  )
}
