import React from 'react'

interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  className?: string
}

const Switch: React.FC<SwitchProps> = ({ 
  checked, 
  onChange, 
  size = 'md',
  disabled = false,
  className = '' 
}) => {
  const sizeClasses = {
    sm: {
      track: 'w-10 h-5',
      thumb: 'w-4 h-4 top-0.5 left-0.5',
      translate: 'translate-x-5'
    },
    md: {
      track: 'w-12 h-6',
      thumb: 'w-5 h-5 top-0.5 left-0.5',
      translate: 'translate-x-6'
    },
    lg: {
      track: 'w-14 h-7',
      thumb: 'w-6 h-6 top-0.5 left-0.5',
      translate: 'translate-x-7'
    }
  }

  const { track, thumb, translate } = sizeClasses[size]

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      disabled={disabled}
      className={`relative inline-flex ${track} rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 ${
        checked 
          ? 'bg-gradient-to-r from-orange-500 to-orange-600 shadow-orange-200 shadow-md' 
          : 'bg-gray-300 hover:bg-gray-400'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
    >
      <span
        className={`${thumb} absolute bg-white rounded-full transition-transform duration-200 ease-in-out shadow-md ${
          checked ? translate : 'translate-x-0'
        } flex items-center justify-center`}
      >
        {/* Optional checkmark/x icons for extra visual feedback */}
        {checked ? (
          <svg className="w-3 h-3 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        ) : (
          <svg className="w-3 h-3 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        )}
      </span>
    </button>
  )
}

export default Switch
