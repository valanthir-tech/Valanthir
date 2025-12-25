import { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'purple' | 'outline' | 'ghost' | 'red'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  icon?: ReactNode
  iconPosition?: 'left' | 'right'
}

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  iconPosition = 'right',
  className = '',
  ...props
}: ButtonProps) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed'
  
  const variants = {
    primary: 'bg-brand-primary text-white hover:bg-blue-700 hover:-translate-y-0.5 hover:shadow-brand-lg focus:ring-brand-primary',
    secondary: 'bg-brand-secondary text-gray-900 hover:bg-cyan-500 hover:-translate-y-0.5 hover:shadow-medium focus:ring-brand-secondary',
    purple: 'bg-brand-purple text-white hover:bg-purple-700 hover:-translate-y-0.5 hover:shadow-lg focus:ring-brand-purple',
    outline: 'bg-transparent border-2 border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white focus:ring-brand-primary',
    ghost: 'bg-transparent text-gray-700 hover:bg-gray-100 hover:text-brand-primary focus:ring-gray-200',
    red: 'bg-red-primary text-white hover:bg-red-dark hover:-translate-y-0.5 hover:shadow-lg focus:ring-red-primary',
  }

  const sizes = {
    sm: 'px-4 py-2 text-sm rounded-lg',
    md: 'px-6 py-3 text-base rounded-lg',
    lg: 'px-8 py-4 text-lg rounded-xl',
  }

  return (
    <button
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      {...props}
    >
      {icon && iconPosition === 'left' && (
        <span className="mr-2">{icon}</span>
      )}
      {children}
      {icon && iconPosition === 'right' && (
        <span className="ml-2">{icon}</span>
      )}
    </button>
  )
}

export default Button
