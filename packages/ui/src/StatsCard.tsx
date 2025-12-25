import { ReactNode } from 'react'

interface StatsCardProps {
  icon?: ReactNode
  label?: string
  title?: string
  description?: string
  value: string | number
  trend?: string
  trendType?: 'up' | 'down' | 'neutral'
  iconBg?: string
  className?: string
  onClick?: () => void
}

const StatsCard = ({
  icon,
  label,
  title,
  description,
  value,
  trend,
  trendType = 'neutral',
  iconBg = 'bg-gradient-to-br from-orange-500 to-red-600',
  className = '',
  onClick
}: StatsCardProps) => {
  const displayLabel = label || title || description || ''
  const trendColors = {
    up: 'text-emerald-600 bg-emerald-50',
    down: 'text-red-600 bg-red-50',
    neutral: 'text-gray-500 bg-gray-50'
  }

  const trendIcons = {
    up: (
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l7-7m0 0l7 7m-7-7v18" />
      </svg>
    ),
    down: (
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
      </svg>
    ),
    neutral: null
  }

  return (
    <div
      onClick={onClick}
      className={`
        relative overflow-hidden
        bg-white rounded-2xl p-4 md:p-5 border border-gray-100/80 
        shadow-sm hover:shadow-xl hover:shadow-gray-200/50
        transition-all duration-300 ease-out
        group
        ${onClick ? 'cursor-pointer active:scale-[0.98]' : ''}
        ${className}
      `}
    >
      {/* Subtle gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-50/0 via-gray-50/0 to-gray-100/0 group-hover:from-orange-50/30 group-hover:via-transparent group-hover:to-red-50/20 transition-all duration-500 pointer-events-none" />
      
      <div className="relative z-10 flex items-start gap-3.5">
        {icon && (
          <div className={`
            relative w-11 h-11 md:w-12 md:h-12 rounded-xl flex items-center justify-center 
            text-white flex-shrink-0 ${iconBg}
            shadow-lg group-hover:shadow-xl group-hover:scale-105
            transition-all duration-300
          `}>
            {/* Icon glow effect */}
            <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10">{icon}</div>
          </div>
        )}
        <div className="min-w-0 flex-1">
          {displayLabel && (
            <p className="text-xs md:text-sm font-medium text-gray-500 truncate mb-0.5 group-hover:text-gray-600 transition-colors">
              {displayLabel}
            </p>
          )}
          <p className="text-xl md:text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent truncate group-hover:from-gray-800 group-hover:to-gray-600 transition-all">
            {value}
          </p>
          {trend && (
            <div className={`inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full text-xs font-semibold ${trendColors[trendType]}`}>
              {trendIcons[trendType]}
              <span>{trend}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default StatsCard

