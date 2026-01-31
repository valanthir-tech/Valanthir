import SuperAdminSidebar from '@/components/SuperAdminSidebar'
import AdminBottomNav from '@/components/AdminBottomNav'
import { useAdminNotifications } from '@/hooks/api/useAdminNotifications'
import { formatDistanceToNow } from 'date-fns' // Assuming date-fns is available, or use native

// Simple time formatter if date-fns not available
const timeAgo = (dateStr: string) => {
  const date = new Date(dateStr)
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (seconds < 60) return 'Just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`
  return `${Math.floor(seconds / 86400)} days ago`
}

const Notifications = () => {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useAdminNotifications()

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="hidden lg:block">
        <SuperAdminSidebar />
      </div>
      <div className="flex-1 lg:ml-64 pb-24 lg:pb-0">
        <div className="p-4 md:p-6 lg:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
              <p className="text-sm text-gray-600">You have {unreadCount} unread notifications</p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={() => markAllAsRead()}
                className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 transition-colors text-sm font-medium"
              >
                Mark All as Read
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden divide-y divide-gray-100">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  No notifications found.
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    onClick={() => markAsRead(notification.id)}
                    className={`p-4 transition-colors cursor-pointer hover:bg-gray-50 ${!notification.is_read ? 'bg-blue-50/50' : 'bg-white'}`}
                  >
                    <div className="flex gap-4">
                      <div className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${!notification.is_read ? 'bg-blue-500' : 'bg-transparent'}`} />
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <h3 className={`text-sm font-medium ${!notification.is_read ? 'text-gray-900' : 'text-gray-600'}`}>
                            {notification.title}
                          </h3>
                          <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                            {timeAgo(notification.created_at)}
                          </span>
                        </div>
                        <p className={`mt-1 text-sm ${!notification.is_read ? 'text-gray-800' : 'text-gray-500'}`}>
                          {notification.message}
                        </p>
                        {notification.action_url && (
                          <a
                            href={notification.action_url}
                            className="mt-2 inline-flex items-center text-sm font-medium text-brand-primary hover:text-brand-primary/80"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {notification.action_label || 'View Details'}
                            <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
      <AdminBottomNav />
    </div>
  )
}

export default Notifications
