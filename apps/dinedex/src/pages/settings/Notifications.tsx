import { useState } from 'react'
import { PageHeader, ActionButton, Switch, Loader } from '@/components/ui'
import { useToast } from '@/contexts/ToastContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useNotificationPreferences, type NotificationPreferences } from '@/hooks/useNotificationPreferences'

interface NotificationChannel {
  id: string
  title: string
  description: string
  dbKey: keyof Omit<NotificationPreferences, 'id' | 'restaurant_id' | 'user_id' | 'created_at' | 'updated_at'>
  iconBg: string
  category: 'email' | 'push' | 'sms'
}

const notificationChannels: NotificationChannel[] = [
  { id: 'email_new_orders', title: 'Email: New Orders', description: 'Get email notifications when new orders arrive', dbKey: 'email_new_orders', iconBg: 'from-orange-500 to-red-600', category: 'email' },
  { id: 'email_order_updates', title: 'Email: Order Updates', description: 'Email notifications for order status changes', dbKey: 'email_order_updates', iconBg: 'from-blue-500 to-indigo-600', category: 'email' },
  { id: 'email_payments', title: 'Email: Payments', description: 'Payment confirmation emails', dbKey: 'email_payments', iconBg: 'from-green-500 to-emerald-600', category: 'email' },
  { id: 'email_inventory', title: 'Email: Low Inventory', description: 'Inventory alerts via email', dbKey: 'email_inventory', iconBg: 'from-yellow-500 to-amber-600', category: 'email' },
  { id: 'email_staff', title: 'Email: Staff Updates', description: 'Staff-related notifications via email', dbKey: 'email_staff', iconBg: 'from-purple-500 to-pink-600', category: 'email' },
  { id: 'email_marketing', title: 'Email: Marketing', description: 'Promotional and marketing emails', dbKey: 'email_marketing', iconBg: 'from-pink-500 to-rose-600', category: 'email' },
  { id: 'push_new_orders', title: 'Push: New Orders', description: 'Push notifications for new orders', dbKey: 'push_new_orders', iconBg: 'from-orange-500 to-red-600', category: 'push' },
  { id: 'push_order_updates', title: 'Push: Order Updates', description: 'Push notifications for order changes', dbKey: 'push_order_updates', iconBg: 'from-blue-500 to-indigo-600', category: 'push' },
  { id: 'push_payments', title: 'Push: Payments', description: 'Payment push notifications', dbKey: 'push_payments', iconBg: 'from-green-500 to-emerald-600', category: 'push' },
  { id: 'push_inventory', title: 'Push: Inventory Alerts', description: 'Low stock push notifications', dbKey: 'push_inventory', iconBg: 'from-yellow-500 to-amber-600', category: 'push' },
  { id: 'push_staff', title: 'Push: Staff Updates', description: 'Staff push notifications', dbKey: 'push_staff', iconBg: 'from-purple-500 to-pink-600', category: 'push' },
  { id: 'sms_new_orders', title: 'SMS: New Orders', description: 'Text messages for new orders', dbKey: 'sms_new_orders', iconBg: 'from-cyan-500 to-teal-600', category: 'sms' },
  { id: 'sms_payments', title: 'SMS: Payments', description: 'Payment confirmation via SMS', dbKey: 'sms_payments', iconBg: 'from-green-500 to-emerald-600', category: 'sms' },
  { id: 'sms_critical', title: 'SMS: Critical Alerts', description: 'Important alerts via text message', dbKey: 'sms_critical', iconBg: 'from-red-500 to-rose-600', category: 'sms' },
]

const Notifications = () => {
  const toast = useToast()
  const { currentRestaurant } = useSupabaseAuth()
  const { preferences, isLoading, updatePreferences, enableAll, disableAll } = useNotificationPreferences(currentRestaurant?.id || '')
  const [isSaving, setIsSaving] = useState(false)

  if (isLoading) {
    return (
      <Loader fullScreen text="Loading preferences..." />
    )
  }

  if (!preferences) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No preferences found</p>
        </div>
      </div>
    )
  }

  const handleToggle = async (key: NotificationChannel['dbKey'], value: boolean) => {
    const result = await updatePreferences({ [key]: value })
    if (result?.data) {
      toast.success('Updated', 'Notification preference updated')
    } else if (result?.error) {
      toast.error('Error', result.error.message)
    }
  }

  const handleEnableAll = async () => {
    setIsSaving(true)
    try {
      const result = await enableAll()
      if (result?.data) {
        toast.success('Success', 'All notifications enabled')
      } else if (result?.error) {
        toast.error('Error', result.error.message)
      }
    } finally {
      setIsSaving(false)
    }
  }

  const handleDisableAll = async () => {
    setIsSaving(true)
    try {
      const result = await disableAll()
      if (result?.data) {
        toast.success('Success', 'All notifications disabled')
      } else if (result?.error) {
        toast.error('Error', result.error.message)
      }
    } finally {
      setIsSaving(false)
    }
  }

  const enabledCount = notificationChannels.filter(channel => preferences[channel.dbKey]).length
  const totalChannels = notificationChannels.length

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Notification Settings"
          subtitle="Configure how you receive alerts and notifications"
          backLink="/dinedex/settings"
        >
          <ActionButton variant="outline" size="md" onClick={handleDisableAll} disabled={isSaving}>
            Disable All
          </ActionButton>
          <ActionButton variant="primary" size="md" onClick={handleEnableAll} disabled={isSaving}>
            Enable All
          </ActionButton>
        </PageHeader>

        {/* Summary Banner */}
        <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl p-6 mb-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold">{enabledCount} Active Notifications</h2>
                <p className="text-orange-100">Out of {totalChannels} available notification channels</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-5xl font-bold">{Math.round((enabledCount / totalChannels) * 100)}%</div>
              <div className="text-orange-100">Enabled</div>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {/* Email Notifications */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Email Notifications
            </h3>
            <div className="space-y-3">
              {notificationChannels.filter(c => c.category === 'email').map((channel) => {
                const isEnabled = preferences[channel.dbKey]
                return (
                  <div key={channel.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${channel.iconBg} flex items-center justify-center text-white flex-shrink-0 ${!isEnabled && 'grayscale opacity-50'}`}>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-900">{channel.title}</h4>
                      <p className="text-sm text-gray-600">{channel.description}</p>
                    </div>
                    <Switch
                      checked={isEnabled || false}
                      onChange={() => handleToggle(channel.dbKey, !isEnabled)}
                      size="md"
                    />
                  </div>
                )
              })}
            </div>
          </div>

          {/* Push Notifications */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              Push Notifications
            </h3>
            <div className="space-y-3">
              {notificationChannels.filter(c => c.category === 'push').map((channel) => {
                const isEnabled = preferences[channel.dbKey]
                return (
                  <div key={channel.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${channel.iconBg} flex items-center justify-center text-white flex-shrink-0 ${!isEnabled && 'grayscale opacity-50'}`}>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-900">{channel.title}</h4>
                      <p className="text-sm text-gray-600">{channel.description}</p>
                    </div>
                    <Switch
                      checked={isEnabled || false}
                      onChange={() => handleToggle(channel.dbKey, !isEnabled)}
                      size="md"
                    />
                  </div>
                )
              })}
            </div>
          </div>

          {/* SMS Notifications */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              SMS Notifications
            </h3>
            <div className="space-y-3">
              {notificationChannels.filter(c => c.category === 'sms').map((channel) => {
                const isEnabled = preferences[channel.dbKey]
                return (
                  <div key={channel.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${channel.iconBg} flex items-center justify-center text-white flex-shrink-0 ${!isEnabled && 'grayscale opacity-50'}`}>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-900">{channel.title}</h4>
                      <p className="text-sm text-gray-600">{channel.description}</p>
                    </div>
                    <Switch
                      checked={isEnabled || false}
                      onChange={() => handleToggle(channel.dbKey, !isEnabled)}
                      size="md"
                    />
                  </div>
                )
              })}
            </div>
          </div>

          {/* Global Settings */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Global Settings</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-900">Notification Sounds</h4>
                  <p className="text-sm text-gray-600">Play sounds with notifications</p>
                </div>
                <Switch
                  checked={preferences.notification_sound || false}
                  onChange={() => handleToggle('notification_sound', !preferences.notification_sound)}
                  size="md"
                />
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-900">Desktop Notifications</h4>
                  <p className="text-sm text-gray-600">Show desktop notifications when app is in background</p>
                </div>
                <Switch
                  checked={preferences.desktop_notifications || false}
                  onChange={() => handleToggle('desktop_notifications', !preferences.desktop_notifications)}
                  size="md"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Notifications
