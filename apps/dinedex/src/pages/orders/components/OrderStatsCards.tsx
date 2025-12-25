/**
 * Order Stats Cards Component
 * Displays statistics for orders
 */

import { StatsCard } from '@/components/ui'
import type { OrderStats } from './OrderTypes'

interface OrderStatsCardsProps {
  stats: OrderStats
  totalRevenue: number
}

export const OrderStatsCards = ({ stats, totalRevenue }: OrderStatsCardsProps) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-4 md:mb-6">
      <StatsCard
        icon={
          <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        }
        label="Total Orders"
        value={stats.total}
        iconBg="bg-gradient-to-br from-orange-500 to-red-600"
      />
      <StatsCard
        icon={
          <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
        label="Pending"
        value={stats.pending}
        iconBg="bg-gradient-to-br from-yellow-500 to-orange-500"
      />
      <StatsCard
        icon={
          <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        }
        label="Preparing"
        value={stats.preparing}
        iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
      />
      <StatsCard
        icon={
          <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
        label="Ready"
        value={stats.ready}
        iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
      />
    </div>
  )
}

export default OrderStatsCards
