import { Link } from 'react-router-dom'
import { ReactNode } from 'react'

interface QuickActionCardProps {
  title: string
  description: string
  href?: string
  onClick?: () => void
  icon: ReactNode
  gradient: string // e.g., 'from-orange-500 to-red-600'
}

export const QuickActionCard = ({
  title,
  description,
  href,
  onClick,
  icon,
  gradient
}: QuickActionCardProps) => {
  const CardContent = () => (
    <>
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
      <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/5 rounded-full translate-y-6 -translate-x-6" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold">{title}</h3>
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
            {icon}
          </div>
        </div>
        <p className="text-white/80 text-sm">{description}</p>
      </div>
    </>
  )

  const baseClasses = `relative overflow-hidden bg-gradient-to-br ${gradient} text-white rounded-2xl p-5 hover:shadow-xl transition-all duration-300 group hover:scale-[1.02] block`

  if (href) {
    return (
      <Link to={href} className={baseClasses}>
        <CardContent />
      </Link>
    )
  }

  return (
    <button onClick={onClick} className={`${baseClasses} w-full text-left`}>
      <CardContent />
    </button>
  )
}

// Pending Actions Card (TailAdmin style)
interface PendingAction {
  title: string
  description: string
  icon: ReactNode
  color: 'yellow' | 'green' | 'blue' | 'red'
  link: string
}

interface PendingActionsCardProps {
  title?: string
  count?: number
  actions: PendingAction[]
}

export const PendingActionsCard = ({
  title = 'Pending Actions',
  count = 0,
  actions
}: PendingActionsCardProps) => {
  const colorStyles = {
    yellow: 'bg-amber-50 border-amber-200 text-amber-600',
    green: 'bg-emerald-50 border-emerald-200 text-emerald-600',
    blue: 'bg-blue-50 border-blue-200 text-blue-600',
    red: 'bg-red-50 border-red-200 text-red-600',
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
        {count > 0 && (
          <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
            {count}
          </span>
        )}
      </div>
      <div className="p-4 space-y-3">
        {actions.map((action, index) => (
          <div 
            key={index} 
            className={`flex items-start gap-3 p-3 rounded-xl border ${colorStyles[action.color]}`}
          >
            <span className="mt-0.5 flex-shrink-0">{action.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-gray-900 text-sm">{action.title}</div>
              <div className="text-xs text-gray-600">{action.description}</div>
            </div>
            <Link 
              to={action.link} 
              className="text-xs text-orange-600 hover:underline font-semibold flex-shrink-0"
            >
              View
            </Link>
          </div>
        ))}
        {actions.length === 0 && (
          <div className="py-4 text-center text-gray-500 text-sm">
            No pending actions
          </div>
        )}
      </div>
    </div>
  )
}

export default QuickActionCard
