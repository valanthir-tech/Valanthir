/**
 * Menu Stats Cards Component
 * Displays statistics for menu items
 */

import { StatsCard } from '@/components/ui'
import type { MenuStats } from './MenuTypes'

interface MenuStatsCardsProps {
  stats: MenuStats
}

export const MenuStatsCards = ({ stats }: MenuStatsCardsProps) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
      <StatsCard
        icon={
          <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        }
        label="Total Items"
        value={stats.total}
        iconBg="bg-gradient-to-br from-orange-500 to-red-600"
      />
      <StatsCard
        icon={
          <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
        label="Available"
        value={stats.available}
        iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
      />
      <StatsCard
        icon={
          <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        }
        label="Out of Stock"
        value={stats.outOfStock}
        iconBg="bg-gradient-to-br from-red-500 to-rose-600"
      />
      <StatsCard
        icon={
          <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
        label="Avg Price"
        value={`Rs. ${stats.avgPrice}`}
        iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
      />
    </div>
  )
}

export default MenuStatsCards
