import { BadgeProps } from './Badge.types'

const Badge = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
  dot = false,
  startIcon,
  endIcon
}: BadgeProps) => {
  const variants = {
    default: 'bg-gray-100 text-gray-800 ring-1 ring-gray-200',
    neutral: 'bg-gray-200 text-gray-800 ring-1 ring-gray-300',
    info: 'bg-blue-50 text-blue-700 ring-1 ring-blue-100',
    success: 'bg-green-50 text-green-700 ring-1 ring-green-100',
    warning: 'bg-orange-50 text-orange-700 ring-1 ring-orange-100',
    danger: 'bg-red-50 text-red-700 ring-1 ring-red-100'
  }

  const sizes = {
    sm: 'text-xs px-2.5 py-1 gap-1.5',
    md: 'text-sm px-3 py-1.5 gap-2'
  }

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ${variants[variant]} ${sizes[size]} ${className}`.trim()}
    >
      {dot && <span className="h-2 w-2 rounded-full bg-current opacity-80" />}
      {startIcon}
      <span className="leading-none">{children}</span>
      {endIcon}
    </span>
  )
}

export default Badge
