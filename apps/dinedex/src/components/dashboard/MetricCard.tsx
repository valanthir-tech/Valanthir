import { ReactNode } from 'react'

// Badge Component (TailAdmin style)
interface BadgeProps {
  children: ReactNode
  color: 'success' | 'error' | 'warning' | 'info' | 'neutral'
  dark?: boolean
}

export const Badge = ({ children, color, dark = false }: BadgeProps) => {
  const colorStyles = {
    success: dark ? 'bg-emerald-900/30 text-emerald-300' : 'bg-emerald-50 text-emerald-600',
    error: dark ? 'bg-red-900/30 text-red-300' : 'bg-red-50 text-red-600',
    warning: dark ? 'bg-amber-900/30 text-amber-300' : 'bg-amber-50 text-amber-600',
    info: dark ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-50 text-blue-600',
    neutral: dark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600',
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-sm font-medium ${colorStyles[color]}`}>
      {children}
    </span>
  )
}

// Arrow Icons
export const ArrowUpIcon = ({ className = '' }: { className?: string }) => (
  <svg className={`w-3 h-3 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
  </svg>
)

export const ArrowDownIcon = ({ className = '' }: { className?: string }) => (
  <svg className={`w-3 h-3 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
  </svg>
)

// Metric Card Component (TailAdmin style)
interface MetricCardProps {
  icon: ReactNode
  iconBg?: string
  label: string
  value: string | number
  trend?: string
  trendType?: 'up' | 'down' | 'neutral'
  showBadge?: boolean
  dark?: boolean
  className?: string
}

export const MetricCard = ({
  icon,
  iconBg = 'bg-gray-100',
  label,
  value,
  trend,
  trendType = 'neutral',
  showBadge = true,
  dark = false,
  className = ''
}: MetricCardProps) => {
  return (
    <div
      className={`
        rounded-xl sm:rounded-2xl border p-3 sm:p-4 hover:shadow-md transition-shadow
        ${dark ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}
        ${className}
      `}
    >
      <div
        className={`flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-lg mb-2 sm:mb-3 ${dark ? `${iconBg} shadow-[0_0_0_1px_rgba(255,255,255,0.08)]` : iconBg
          }`}
      >
        <span className={`${dark ? 'text-white' : 'text-white'} [&>svg]:w-4 [&>svg]:h-4 sm:[&>svg]:w-5 sm:[&>svg]:h-5`}>{icon}</span>
      </div>

      <span className={`text-[10px] sm:text-xs font-medium ${dark ? 'text-gray-300' : 'text-gray-500'} line-clamp-1`}>{label}</span>
      <h4 className={`mt-0.5 sm:mt-1 font-bold text-lg sm:text-xl ${dark ? 'text-gray-50' : 'text-gray-800'} truncate`}>{value}</h4>

      {showBadge && trend && (
        <div className="mt-1.5 sm:mt-2">
          <Badge
            color={trendType === 'up' ? 'success' : trendType === 'down' ? 'error' : 'neutral'}
            dark={dark}
          >
            {trendType === 'up' && <ArrowUpIcon />}
            {trendType === 'down' && <ArrowDownIcon />}
            <span className="truncate max-w-[80px] sm:max-w-none">{trend}</span>
          </Badge>
        </div>
      )}
    </div>
  )
}

export default MetricCard
