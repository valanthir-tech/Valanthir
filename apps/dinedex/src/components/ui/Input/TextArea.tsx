import { forwardRef, useState } from 'react'
import { TextAreaProps } from './Input.types'

/**
 * TextArea Component
 * Multiline text input with character count and consistent styling
 */
const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(({
  variant = 'default',
  inputSize = 'md',
  error,
  helperText,
  rows = 4,
  maxLength,
  showCharCount = false,
  fullWidth = false,
  className = '',
  disabled,
  value,
  onChange,
  ...props
}, ref) => {
  const [charCount, setCharCount] = useState(
    value ? String(value).length : 0
  )

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCharCount(e.target.value.length)
    onChange?.(e)
  }

  const baseStyles = `
    w-full border rounded-xl resize-y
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

  const textAreaClasses = `
    ${baseStyles}
    ${variants[inputVariant]}
    ${sizes[inputSize]}
    ${className}
  `.trim().replace(/\s+/g, ' ')

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      <textarea
        ref={ref}
        className={textAreaClasses}
        rows={rows}
        maxLength={maxLength}
        disabled={disabled}
        value={value}
        onChange={handleChange}
        {...props}
      />
      
      <div className="flex items-center justify-between mt-1.5">
        <div className="flex-1">
          {(error || helperText) && (
            <p className={`text-xs ${error ? 'text-red-600' : 'text-gray-500'}`}>
              {error || helperText}
            </p>
          )}
        </div>
        
        {(showCharCount || maxLength) && (
          <p className="text-xs text-gray-500">
            {charCount}{maxLength ? ` / ${maxLength}` : ''}
          </p>
        )}
      </div>
    </div>
  )
})

TextArea.displayName = 'TextArea'

export default TextArea
