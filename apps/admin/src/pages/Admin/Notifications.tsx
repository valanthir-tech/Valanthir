import SuperAdminSidebar from '@/components/SuperAdminSidebar'
import AdminBottomNav from '@/components/AdminBottomNav'
import { useState } from 'react'

interface Notification {
  id: string
  type: 'system' | 'billing' | 'security' | 'user' | 'support'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  title: string
  message: string
  tenant?: string
  timestamp: string
  read: boolean
  actionRequired: boolean
}

const Notifications = () => {
  const [filter, setFilter] = useState('all')
  const [showUnreadOnly, setShowUnreadOnly] = useState(false)

  const notifications: Notification[] = [
    { id: 'N001', type: 'billing', priority: 'high', title: 'Payment Failed', message: 'Subscription payment failed for Kathmandu Kitchen. Auto-renewal will be retried in 24 hours.', tenant: 'Kathmandu Kitchen', timestamp: '5 minutes ago', read: false, actionRequired: true },
    { id: 'N002', type: 'security', priority: 'urgent', title: 'Multiple Login Attempts', message: 'Suspicious login activity detected for account ram@himalayanbistro.com from IP 192.168.1.100', tenant: 'Himalayan Bistro', timestamp: '15 minutes ago', read: false, actionRequired: true },
    { id: 'N003', type: 'user', priority: 'medium', title: 'New User Registration', message: 'New user Maya Limbu registered for Kathmandu Kitchen as Staff role.', tenant: 'Kathmandu Kitchen', timestamp: '1 hour ago', read: true, actionRequired: false },
    { id: 'N004', type: 'support', priority: 'high', title: 'Support Ticket Escalated', message: 'Ticket #145 from Himalayan Bistro has been escalated to high priority.', tenant: 'Himalayan Bistro', timestamp: '2 hours ago', read: false, actionRequired: true },
    { id: 'N005', type: 'system', priority: 'low', title: 'System Maintenance Scheduled', message: 'Platform maintenance scheduled for Nov 15, 2025 02:00 AM - 04:00 AM NPT.', timestamp: '3 hours ago', read: true, actionRequired: false },
    { id: 'N006', type: 'billing', priority: 'medium', title: 'Subscription Expiring Soon', message: 'Annapurna Cafe subscription will expire in 3 days. Renewal reminder sent.', tenant: 'Annapurna Cafe', timestamp: '5 hours ago', read: true, actionRequired: false },
    { id: 'N007', type: 'user', priority: 'low', title: 'User Profile Updated', message: 'Sita Gurung updated their profile information.', tenant: 'Kathmandu Kitchen', timestamp: '1 day ago', read: true, actionRequired: false },
    { id: 'N008', type: 'system', priority: 'high', title: 'High API Usage Detected', message: 'API usage for Everest Restaurant exceeded 80% of monthly quota.', tenant: 'Everest Restaurant', timestamp: '1 day ago', read: false, actionRequired: true },
  ]

  const filteredNotifications = notifications.filter(notif => {
    const matchesFilter = filter === 'all' || notif.type === filter
    const matchesRead = !showUnreadOnly || !notif.read
    return matchesFilter && matchesRead
  })

  const stats = {
    total: notifications.length,
    unread: notifications.filter(n => !n.read).length,
    actionRequired: notifications.filter(n => n.actionRequired).length,
    urgent: notifications.filter(n => n.priority === 'urgent').length,
  }

  const getTypeColor = (type: string) => {
    const colors = { system: 'bg-blue-100 text-blue-700', billing: 'bg-green-100 text-green-700', security: 'bg-red-100 text-red-700', user: 'bg-purple-100 text-purple-700', support: 'bg-yellow-100 text-yellow-700' }
    return colors[type as keyof typeof colors]
  }

  const getPriorityBadge = (priority: string) => {
    const badges = { low: 'bg-gray-100 text-gray-700 border-gray-200', medium: 'bg-blue-100 text-blue-700 border-blue-200', high: 'bg-yellow-100 text-yellow-700 border-yellow-200', urgent: 'bg-red-100 text-red-700 border-red-200' }
    return badges[priority as keyof typeof badges]
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Desktop Sidebar - Hidden on mobile */}
      <div className="hidden lg:block">
        <SuperAdminSidebar />
      </div>
      <div className="flex-1 lg:ml-64 pb-24 lg:pb-0 min-w-0">
        <div className="p-4 md:p-6 lg:p-8 max-w-full overflow-x-hidden">
          <div className="mb-4 md:mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 md:gap-0 mb-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Notifications</h1>
                <p className="text-sm md:text-base text-gray-600 mt-1">System alerts, updates, and important messages</p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 md:gap-3">
                <button className="px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 active:scale-95 transition-all">Mark All as Read</button>
                <button className="px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 active:scale-95 transition-all">Settings</button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-4 md:mb-6">
              <div className="bg-white rounded-lg p-3 md:p-4 border border-gray-200 active:scale-95 transition-all">
                <div className="text-xs md:text-sm text-gray-600 mb-1">Total</div>
                <div className="text-xl md:text-2xl font-bold text-gray-900">{stats.total}</div>
              </div>
              <div className="bg-white rounded-lg p-3 md:p-4 border border-blue-200 bg-blue-50 active:scale-95 transition-all">
                <div className="text-xs md:text-sm text-blue-700 mb-1">Unread</div>
                <div className="text-xl md:text-2xl font-bold text-blue-900">{stats.unread}</div>
              </div>
              <div className="bg-white rounded-lg p-3 md:p-4 border border-yellow-200 bg-yellow-50 active:scale-95 transition-all">
                <div className="text-xs md:text-sm text-yellow-700 mb-1">Action Required</div>
                <div className="text-xl md:text-2xl font-bold text-yellow-900">{stats.actionRequired}</div>
              </div>
              <div className="bg-white rounded-lg p-3 md:p-4 border border-red-200 bg-red-50 active:scale-95 transition-all">
                <div className="text-xs md:text-sm text-red-700 mb-1">Urgent</div>
                <div className="text-xl md:text-2xl font-bold text-red-900">{stats.urgent}</div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-3 md:p-4 border border-gray-200 mb-4 md:mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 md:gap-0">
                <div className="flex items-center gap-1 md:gap-2 overflow-x-auto scrollbar-hide pb-2 sm:pb-0">
                  {['all', 'system', 'billing', 'security', 'user', 'support'].map(type => (
                    <button key={type} onClick={() => setFilter(type)} className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-semibold transition-all whitespace-nowrap active:scale-95 ${filter === type ? 'bg-brand-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{type.charAt(0).toUpperCase() + type.slice(1)}</button>
                  ))}
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={showUnreadOnly} onChange={(e) => setShowUnreadOnly(e.target.checked)} className="w-4 h-4 text-brand-primary focus:ring-brand-primary rounded" />
                  <span className="text-xs md:text-sm font-medium text-gray-700 whitespace-nowrap">Show unread only</span>
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-2 md:space-y-3">
            {filteredNotifications.map((notif) => (
              <div key={notif.id} className={`bg-white rounded-lg border p-3 md:p-4 transition-all hover:shadow-md active:scale-[0.99] ${notif.read ? 'border-gray-200' : 'border-brand-primary bg-blue-50'}`}>
                <div className="flex flex-col sm:flex-row sm:items-start gap-3 md:gap-4">
                  <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full ${getTypeColor(notif.type)} flex items-center justify-center flex-shrink-0`}>
                    <span className="text-xs md:text-sm font-bold">{notif.type.charAt(0).toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="font-bold text-sm md:text-base text-gray-900">{notif.title}</h3>
                          {!notif.read && <span className="w-2 h-2 rounded-full bg-brand-primary flex-shrink-0"></span>}
                        </div>
                        <p className="text-xs md:text-sm text-gray-600">{notif.message}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-semibold border whitespace-nowrap ${getPriorityBadge(notif.priority)}`}>{notif.priority.toUpperCase()}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex items-center flex-wrap gap-2 md:gap-4 text-xs text-gray-500">
                        <span>{notif.timestamp}</span>
                        {notif.tenant && <span>• {notif.tenant}</span>}
                        <span className="capitalize">• {notif.type}</span>
                      </div>
                      <div className="flex items-center gap-1 md:gap-2">
                        {notif.actionRequired && <button className="px-2 md:px-3 py-1 bg-brand-primary text-white text-xs rounded hover:bg-blue-700 active:scale-95 transition-all whitespace-nowrap">Take Action</button>}
                        {!notif.read && <button className="px-2 md:px-3 py-1 border border-gray-300 text-gray-700 text-xs rounded hover:bg-gray-50 active:scale-95 transition-all whitespace-nowrap">Mark as Read</button>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {filteredNotifications.length === 0 && (
              <div className="bg-white rounded-lg p-8 md:p-12 border border-gray-200 text-center">
                <p className="text-sm md:text-base text-gray-600">No notifications found.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <AdminBottomNav />
    </div>
  )
}

export default Notifications

