import { forwardRef } from 'react'
import { InputProps } from './Input.types'

/**
 * Input Component
 * Standardized text input with error states, icons, and consistent styling
 */
const Input = forwardRef<HTMLInputElement, InputProps>(({
  variant = 'default',
  inputSize = 'md',
  error,
  helperText,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}, ref) => {
  const baseStyles = `
    w-full border rounded-xl
    transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-offset-0
    disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50
  `

  const variants = {
    default: `
      border-gray-200
      focus:ring-orange-500/20 focus:border-orange-400
      hover:border-gray-300
    `,
    error: `
      border-red-300
      focus:ring-red-500/20 focus:border-red-400
      bg-red-50/50
    `,
    success: `
      border-green-300
      focus:ring-green-500/20 focus:border-green-400
      bg-green-50/50
    `
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-3 text-sm',
    lg: 'px-5 py-4 text-base'
  }

  const inputVariant = error ? 'error' : variant

  const inputClasses = `
    ${baseStyles}
    ${variants[inputVariant]}
    ${sizes[inputSize]}
    ${leftIcon ? 'pl-10' : ''}
    ${rightIcon ? 'pr-10' : ''}
    ${className}
  `.trim().replace(/\s+/g, ' ')

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            {leftIcon}
          </div>
        )}
        
        <input
          ref={ref}
          className={inputClasses}
          disabled={disabled}
          {...props}
        />
        
        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            {rightIcon}
          </div>
        )}
      </div>
      
      {(error || helperText) && (
        <p className={`mt-1.5 text-xs ${error ? 'text-red-600' : 'text-gray-500'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  )
})

Input.displayName = 'Input'

export default Input
