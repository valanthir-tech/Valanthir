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
    up: 'text-green-600',
    down: 'text-red-600',
    neutral: 'text-gray-500'
  }

  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-xl p-4 md:p-5 border border-gray-100 
        shadow-sm hover:shadow-md transition-all duration-200
        ${onClick ? 'cursor-pointer active:scale-[0.98]' : ''}
        ${className}
      `}
    >
      <div className="flex items-start gap-3">
        {icon && (
          <div className={`
            w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center 
            text-white flex-shrink-0 ${iconBg}
          `}>
            {icon}
          </div>
        )}
        <div className="min-w-0 flex-1">
          {displayLabel && (
            <p className="text-xs md:text-sm font-medium text-gray-500 truncate">
              {displayLabel}
            </p>
          )}
          <p className="text-xl md:text-2xl font-bold text-gray-900 truncate">
            {value}
          </p>
          {trend && (
            <p className={`text-xs font-semibold ${trendColors[trendType]}`}>
              {trend}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default StatsCard

