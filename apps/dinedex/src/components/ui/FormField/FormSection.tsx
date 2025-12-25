import { FormSectionProps } from './FormField.types'

/**
 * FormSection Component
 * Groups related form fields with optional title and description
 */
const FormSection = ({
  title,
  description,
  children,
  className = '',
  divider = true
}: FormSectionProps) => {
  return (
    <div className={className}>
      {(title || description) && (
        <div className={`${divider ? 'pb-4 border-b border-gray-100' : 'pb-3'} mb-4`}>
          {title && (
            <h3 className="text-base font-semibold text-gray-900">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-sm text-gray-600 mt-1">
              {description}
            </p>
          )}
        </div>
      )}
      <div className="space-y-4">
        {children}
      </div>
    </div>
  )
}

export default FormSection
