import { ReactNode } from 'react'

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg'
  color?: 'orange' | 'white' | 'gray'
  className?: string
  text?: string
  fullScreen?: boolean
}

/**
 * Unified Loader Component
 * Simple orange circular spinner - consistent across the entire app
 */
export const Loader = ({
  size = 'md',
  color = 'orange',
  className = '',
  text,
  fullScreen = false
}: LoaderProps) => {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-12 h-12 border-4',
    lg: 'w-16 h-16 border-4'
  }

  const colorClasses = {
    orange: 'border-orange-500 border-t-transparent',
    white: 'border-white border-t-transparent',
    gray: 'border-gray-300 border-t-transparent'
  }

  const spinner = (
    <div className={`${sizeClasses[size]} ${colorClasses[color]} rounded-full animate-spin ${className}`} />
  )

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center justify-center gap-4">
          {spinner}
          {text && <p className="text-gray-600 font-medium text-center">{text}</p>}
        </div>
      </div>
    )
  }

  if (text) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 w-full">
        {spinner}
        <p className="text-gray-600 text-center">{text}</p>
      </div>
    )
  }

  return spinner
}

export default Loader

