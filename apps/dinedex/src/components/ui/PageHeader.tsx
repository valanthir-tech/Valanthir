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
    <div className={`mb-4 sm:mb-6 ${className}`}>
      {backLink && (
        <Link
          to={backLink}
          className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 mb-2 sm:mb-3 transition-colors touch-manipulation min-h-[36px]"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="hidden sm:inline">{backLabel}</span>
        </Link>
      )}
      
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 truncate leading-tight">
            {title}
          </h1>
          {displaySubtitle && (
            <p className="text-xs sm:text-sm md:text-base text-gray-600 mt-0.5 sm:mt-1 line-clamp-2 sm:line-clamp-1">
              {displaySubtitle}
            </p>
          )}
        </div>
        
        {(action || children) && (
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0 -mx-1 overflow-x-auto scrollbar-hide pb-1 sm:pb-0 sm:mx-0 sm:overflow-visible">
            <div className="flex items-center gap-2 sm:gap-3 px-1 sm:px-0">
              {action}
              {children}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PageHeader

