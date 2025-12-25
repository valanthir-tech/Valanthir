import { FormFieldProps } from './FormField.types'

/**
 * FormField Component
 * Wrapper for form inputs with label, error, and helper text
 */
const FormField = ({
  label,
  error,
  helperText,
  required = false,
  optional = false,
  children,
  htmlFor,
  variant = 'default',
  labelPosition = 'top',
  className = '',
  labelClassName = '',
  description,
  showErrorIcon = true
}: FormFieldProps) => {
  const isInline = variant === 'inline' || labelPosition === 'left'

  return (
    <div className={`${isInline ? 'flex items-start gap-4' : ''} ${className}`}>
      {label && (
        <div className={isInline ? 'flex-shrink-0 pt-3' : 'mb-1.5'}>
          <label
            htmlFor={htmlFor}
            className={`
              block text-sm font-medium text-gray-700
              ${labelClassName}
            `}
          >
            {label}
            {required && (
              <span className="text-red-500 ml-1" aria-label="required">
                *
              </span>
            )}
            {optional && !required && (
              <span className="text-gray-400 ml-1 font-normal text-xs">
                (optional)
              </span>
            )}
          </label>
          {description && (
            <p className="text-xs text-gray-500 mt-0.5">
              {description}
            </p>
          )}
        </div>
      )}

      <div className={isInline ? 'flex-1' : 'w-full'}>
        {children}

        {(error || helperText) && (
          <div className="mt-1.5 flex items-start gap-1.5">
            {error && showErrorIcon && (
              <svg
                className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            )}
            <p className={`text-xs flex-1 ${error ? 'text-red-600' : 'text-gray-500'}`}>
              {error || helperText}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default FormField
