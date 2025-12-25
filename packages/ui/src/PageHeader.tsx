import { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface PageHeaderProps {
  title: string
  subtitle?: string
  description?: string
  action?: ReactNode
  children?: ReactNode
  backLink?: string
  backLabel?: string
  className?: string
}

const PageHeader = ({
  title,
  subtitle,
  description,
  action,
  children,
  backLink,
  backLabel = 'Back',
  className = ''
}: PageHeaderProps) => {
  const displaySubtitle = subtitle || description
  return (
    <div className={`mb-6 ${className}`}>
      {backLink && (
        <Link
          to={backLink}
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-3 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {backLabel}
        </Link>
      )}
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 truncate">
            {title}
          </h1>
          {displaySubtitle && (
            <p className="text-sm md:text-base text-gray-600 mt-1">
              {displaySubtitle}
            </p>
          )}
        </div>
        
        {(action || children) && (
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {action}
            {children}
          </div>
        )}
      </div>
    </div>
  )
}

export default PageHeader

