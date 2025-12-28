import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, TabGroup, ActionButton, EmptyState, Loader } from '@/components/ui'
import { useNotifications } from '@/hooks/api'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { Notification } from '@/lib/database.types'

const NotificationFeed = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<string>('all')
  
  // Get current user and restaurant
  const { user, currentRestaurant } = useSupabaseAuth()
  
  // Use notifications hook with Supabase
  const { 
    notifications, 
    unreadCount,
    isLoading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    fetchNotifications
  } = useNotifications({ 
    userId: user?.id,
    restaurantId: currentRestaurant?.id,
    autoFetch: true 
  })

  const getTypeIcon = (type: string) => {
    const icons: { [key: string]: JSX.Element } = {
      order: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>,
      payment: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
      inventory: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>,
      reservation: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
      review: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>,
      system: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
      staff: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
    }
    return icons[type] || icons.system
  }

  const getTypeBg = (type: string, priority: string) => {
    if (priority === 'high') return 'from-red-500 to-rose-600'
    const colors: { [key: string]: string } = {
      order: 'from-orange-500 to-red-600',
      payment: 'from-green-500 to-emerald-600',
      inventory: 'from-yellow-500 to-amber-600',
      reservation: 'from-blue-500 to-indigo-600',
      review: 'from-purple-500 to-pink-600',
      system: 'from-gray-500 to-gray-600',
      staff: 'from-cyan-500 to-teal-600',
    }
    return colors[type] || 'from-gray-500 to-gray-600'
  }

  // Format time ago
  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter(notif => {
      if (activeTab === 'all') return true
      if (activeTab === 'unread') return !notif.is_read
      return notif.type === activeTab
    })
  }, [notifications, activeTab])

  // Get action data from notification
  const getActionData = (notification: Notification) => {
    const data = notification.action_data as Record<string, any> | null
    return data || {}
  }

  const handleMarkAsRead = async (id: string) => {
    await markAsRead(id)
  }

  const handleMarkAllAsRead = async () => {
    await markAllAsRead()
  }

  const handleDelete = async (id: string) => {
    await deleteNotification(id)
  }

  const tabs = [
    { id: 'all', label: `All (${notifications.length})` },
    { id: 'unread', label: `Unread (${unreadCount})`, badge: unreadCount > 0 ? unreadCount : undefined },
    { id: 'order', label: 'Orders' },
    { id: 'payment', label: 'Payments' },
    { id: 'inventory', label: 'Inventory' },
  ]

  // Loading state
  if (isLoading && notifications.length === 0) {
    return (
      <Loader fullScreen text="Loading notifications..." size="lg" />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Notifications"
          subtitle={unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : "All caught up!"}
        >
          <ActionButton variant="outline" size="md" onClick={handleMarkAllAsRead} disabled={unreadCount === 0}>
            Mark All Read
          </ActionButton>
          <ActionButton 
            variant="primary" 
            size="md"
            onClick={() => navigate('/dinedex/settings/notifications')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
          >
            Settings
          </ActionButton>
        </PageHeader>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-red-600">{error}</p>
            <button 
              onClick={() => fetchNotifications()}
              className="mt-2 text-sm text-red-700 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Tabs */}
        <TabGroup
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          theme="orange"
          className="mb-6"
        />

        {/* Notifications List */}
        <div className="max-w-4xl mx-auto">
          {filteredNotifications.length === 0 ? (
            <EmptyState
              icon={<svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>}
              title="No Notifications"
              description={notifications.length === 0 
                ? "You don't have any notifications yet." 
                : "No notifications match this filter."
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((notification) => {
                const actionData = getActionData(notification)
                
                return (
                  <div
                    key={notification.id}
                    className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all hover:shadow-lg ${
                      notification.is_read ? 'border-gray-100' : 'border-orange-200 ring-1 ring-orange-100'
                    }`}
                  >
                    <div className="p-4 md:p-5">
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${getTypeBg(notification.type, notification.priority)} flex items-center justify-center text-white shadow-lg flex-shrink-0`}>
                          {getTypeIcon(notification.type)}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3 mb-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-bold text-gray-900 text-sm md:text-base">
                                {notification.title}
                              </h3>
                              {!notification.is_read && (
                                <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
                              )}
                              {notification.priority === 'high' && (
                                <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs font-bold rounded-full">
                                  URGENT
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-gray-500 whitespace-nowrap flex-shrink-0">
                              {formatTimeAgo(notification.created_at)}
                            </span>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                            {notification.message}
                          </p>

                          {/* Metadata Tags */}
                          {Object.keys(actionData).length > 0 && (
                            <div className="flex items-center gap-2 flex-wrap mb-3">
                              {actionData.orderId && (
                                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-lg">
                                  {actionData.orderId}
                                </span>
                              )}
                              {actionData.tableNumber && (
                                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg">
                                  Table {actionData.tableNumber}
                                </span>
                              )}
                              {actionData.amount && (
                                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-lg">
                                  Rs. {actionData.amount.toLocaleString()}
                                </span>
                              )}
                              {actionData.customerName && (
                                <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-lg">
                                  {actionData.customerName}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex items-center gap-2 flex-wrap">
                            {notification.action_url && (
                              <ActionButton
                                variant="primary"
                                size="sm"
                                onClick={() => {
                                  handleMarkAsRead(notification.id)
                                  navigate(notification.action_url!)
                                }}
                              >
                                {actionData.actionLabel || 'View'}
                              </ActionButton>
                            )}
                            {!notification.is_read && (
                              <ActionButton
                                variant="outline"
                                size="sm"
                                onClick={() => handleMarkAsRead(notification.id)}
                              >
                                Mark Read
                              </ActionButton>
                            )}
                            <button
                              onClick={() => handleDelete(notification.id)}
                              className="ml-auto p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default NotificationFeed
