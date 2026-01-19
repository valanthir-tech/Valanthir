import { Link } from 'react-router-dom'
import { ButtonProps } from './Button.types'

/**
 * Unified Button Component
 * Merges functionality from Button.tsx and ActionButton.tsx
 * 
 * Features:
 * - All variants: primary, secondary, outline, ghost, danger, purple
 * - Routing support via href prop
 * - Icon support with flexible positioning
 * - Multiple sizes and customization options
 * - Consistent orange gradient theme (DineDex style)
 */
const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  href,
  fullWidth = false,
  rounded = 'full',
  className = '',
  disabled,
  type = 'button',
  ...props
}: ButtonProps) => {
  const baseStyles = `
    inline-flex items-center justify-center font-semibold
    transition-all duration-200 active:scale-95
    focus:outline-none focus:ring-2 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
  `

  const variants = {
    primary: `
      bg-gradient-to-r from-orange-500 to-red-500 text-white
      hover:from-orange-600 hover:to-red-600 hover:shadow-lg hover:shadow-orange-500/30
      focus:ring-orange-500
    `,
    secondary: `
      bg-gray-900 text-white
      hover:bg-gray-800 hover:shadow-lg
      focus:ring-gray-900
    `,
    outline: `
      bg-white border-2 border-gray-200 text-gray-700
      hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50
      focus:ring-orange-500
    `,
    ghost: `
      bg-transparent text-gray-700
      hover:bg-gray-100 hover:text-gray-900
      focus:ring-gray-300
    `,
    danger: `
      bg-red-600 text-white
      hover:bg-red-700 hover:shadow-lg hover:shadow-red-500/25
      focus:ring-red-500
    `,
    purple: `
      bg-gradient-to-r from-purple-500 to-pink-600 text-white
      hover:from-purple-600 hover:to-pink-700 hover:shadow-lg hover:shadow-purple-500/30
      focus:ring-purple-500
    `
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-xs min-h-[36px] min-w-[36px] gap-1.5',
    md: 'px-4 py-2.5 text-sm min-h-[44px] min-w-[44px] gap-2',
    lg: 'px-6 py-3 text-base min-h-[48px] min-w-[48px] gap-2.5'
  }

  const roundedStyles = {
    lg: 'rounded-lg',
    full: 'rounded-full'
  }

  const buttonClasses = `
    ${baseStyles}
    ${variants[variant]}
    ${sizes[size]}
    ${roundedStyles[rounded]}
    ${fullWidth ? 'w-full' : ''}
    ${className}
  `.trim().replace(/\s+/g, ' ')

  const content = (
    <>
      {icon && iconPosition === 'left' && (
        <span className="flex-shrink-0">{icon}</span>
      )}
      <span>{children}</span>
      {icon && iconPosition === 'right' && (
        <span className="flex-shrink-0">{icon}</span>
      )}
    </>
  )

  // Render as Link if href is provided and not disabled
  if (href && !disabled) {
    return (
      <Link to={href} className={buttonClasses}>
        {content}
      </Link>
    )
  }

  // Render as button
  return (
    <button 
      type={type}
      className={buttonClasses} 
      disabled={disabled} 
      {...props}
    >
      {content}
    </button>
  )
}

export default Button

