import { ReactNode } from 'react'
import ActionButton from './ActionButton'

interface EmptyStateProps {
  icon?: ReactNode
  emoji?: string
  title: string
  description?: string
  actionLabel?: string
  actionHref?: string
  onAction?: () => void
  action?: ReactNode
  className?: string
}

const EmptyState = ({
  icon,
  emoji,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  action,
  className = ''
}: EmptyStateProps) => {
  return (
    <div className={`
      bg-white rounded-2xl border border-gray-100 shadow-sm
      p-8 md:p-12 text-center
      ${className}
    `}>
      {emoji && (
        <div className="text-5xl md:text-6xl mb-4">{emoji}</div>
      )}
      
      {icon && !emoji && (
        <div className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 text-gray-300">
          {icon}
        </div>
      )}
      
      <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2">
        {title}
      </h3>
      
      {description && (
        <p className="text-sm md:text-base text-gray-500 mb-6 max-w-md mx-auto">
          {description}
        </p>
      )}
      
      {action && action}
      
      {!action && (actionLabel && (actionHref || onAction)) && (
        <ActionButton
          variant="primary"
          size="md"
          href={actionHref}
          onClick={onAction}
        >
          {actionLabel}
        </ActionButton>
      )}
    </div>
  )
}

export default EmptyState

