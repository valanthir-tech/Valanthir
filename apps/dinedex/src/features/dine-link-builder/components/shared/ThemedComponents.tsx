// ============================================================================
// Themed Components - Shared UI components that use the theme system
// Used by both DineLink Website and QR Menu for visual consistency
// ============================================================================

import React from 'react'

// ============================================================================
// THEMED BUTTON
// ============================================================================

interface ThemedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  children: React.ReactNode
  loading?: boolean
  icon?: React.ReactNode
}

export function ThemedButton({
  variant = 'primary',
  size = 'md',
  children,
  loading = false,
  icon,
  className = '',
  disabled,
  ...props
}: ThemedButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center font-medium transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed'
  
  const variantStyles = {
    primary: 'bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-dark)] text-white shadow-md hover:shadow-lg',
    secondary: 'bg-[var(--theme-secondary)] hover:opacity-90 text-white',
    outline: 'border-2 border-[var(--theme-primary)] text-[var(--theme-primary)] hover:bg-[var(--theme-primary-light)]',
    ghost: 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] hover:bg-[var(--theme-border)]'
  }
  
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm rounded-[var(--theme-radius-md)] gap-1.5',
    md: 'px-4 py-2.5 text-base rounded-[var(--theme-radius-lg)] gap-2',
    lg: 'px-6 py-3 text-lg rounded-[var(--theme-radius-xl)] gap-2.5'
  }
  
  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : icon}
      {children}
    </button>
  )
}

// ============================================================================
// THEMED CARD
// ============================================================================

interface ThemedCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  padding?: 'none' | 'sm' | 'md' | 'lg'
  hover?: boolean
}

export function ThemedCard({
  children,
  padding = 'md',
  hover = false,
  className = '',
  ...props
}: ThemedCardProps) {
  const baseStyles = 'bg-[var(--theme-surface)] rounded-[var(--theme-radius-xl)] transition-all'
  
  const paddingStyles = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6'
  }
  
  const shadowStyle = 'shadow-[var(--theme-shadow-md)]'
  const hoverStyle = hover ? 'hover:shadow-[var(--theme-shadow-lg)] hover:-translate-y-0.5 cursor-pointer' : ''
  
  return (
    <div 
      className={`${baseStyles} ${paddingStyles[padding]} ${shadowStyle} ${hoverStyle} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

// ============================================================================
// THEMED BADGE
// ============================================================================

interface ThemedBadgeProps {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'neutral'
  size?: 'sm' | 'md'
}

export function ThemedBadge({
  children,
  variant = 'primary',
  size = 'sm'
}: ThemedBadgeProps) {
  const baseStyles = 'inline-flex items-center font-medium rounded-full'
  
  const variantStyles = {
    primary: 'bg-[var(--theme-primary-light)] text-[var(--theme-primary-dark)]',
    secondary: 'bg-[var(--theme-secondary)]/10 text-[var(--theme-secondary)]',
    success: 'bg-[var(--theme-success)]/10 text-[var(--theme-success)]',
    warning: 'bg-[var(--theme-warning)]/10 text-[var(--theme-warning)]',
    error: 'bg-[var(--theme-error)]/10 text-[var(--theme-error)]',
    neutral: 'bg-[var(--theme-border)] text-[var(--theme-text-muted)]'
  }
  
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm'
  }
  
  return (
    <span className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]}`}>
      {children}
    </span>
  )
}

// ============================================================================
// THEMED INPUT
// ============================================================================

interface ThemedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
}

export function ThemedInput({
  label,
  error,
  icon,
  className = '',
  ...props
}: ThemedInputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-[var(--theme-text)] mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--theme-text-muted)]">
            {icon}
          </span>
        )}
        <input
          className={`w-full bg-[var(--theme-surface)] text-[var(--theme-text)] placeholder:text-[var(--theme-text-muted)] border border-[var(--theme-border)] rounded-[var(--theme-radius-lg)] px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all ${
            icon ? 'pl-10' : ''
          } ${error ? 'border-[var(--theme-error)]' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1 text-sm text-[var(--theme-error)]">{error}</p>
      )}
    </div>
  )
}

// ============================================================================
// THEMED HEADER
// ============================================================================

interface ThemedHeaderProps {
  title: string
  subtitle?: string
  logo?: string
  rightContent?: React.ReactNode
  showGradient?: boolean
}

export function ThemedHeader({
  title,
  subtitle,
  logo,
  rightContent,
  showGradient = true
}: ThemedHeaderProps) {
  return (
    <div className={`sticky top-0 z-40 backdrop-blur-lg border-b border-[var(--theme-border)] shadow-sm ${
      showGradient ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)]' : 'bg-[var(--theme-surface)]/95'
    }`}>
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {logo ? (
              <img src={logo} alt={title} className="w-10 h-10 rounded-xl object-cover shadow-lg" />
            ) : (
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${
                showGradient 
                  ? 'bg-white/20 backdrop-blur' 
                  : 'bg-gradient-to-br from-[var(--theme-primary)] to-[var(--theme-secondary)]'
              }`}>
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            )}
            <div>
              <h1 className={`text-lg font-bold leading-tight ${showGradient ? 'text-white' : 'text-[var(--theme-text)]'}`}>
                {title}
              </h1>
              {subtitle && (
                <p className={`text-xs font-medium ${showGradient ? 'text-white/80' : 'text-[var(--theme-primary)]'}`}>
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {rightContent}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// THEMED CATEGORY PILL
// ============================================================================

interface ThemedCategoryPillProps {
  label: string
  icon?: string
  isActive?: boolean
  onClick?: () => void
}

export function ThemedCategoryPill({
  label,
  icon,
  isActive = false,
  onClick
}: ThemedCategoryPillProps) {
  return (
    <button
      onClick={onClick}
      className={`px-3 md:px-4 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
        isActive
          ? 'bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)] text-white shadow-md'
          : 'bg-[var(--theme-border)] text-[var(--theme-text-muted)] hover:bg-[var(--theme-border)]/80'
      }`}
    >
      {icon && (
        <img src={icon} alt={label} className="w-5 h-5 md:w-6 md:h-6 rounded-full object-cover" />
      )}
      {label}
    </button>
  )
}

// ============================================================================
// THEMED PRICE TAG
// ============================================================================

interface ThemedPriceTagProps {
  price: number
  currency?: string
  size?: 'sm' | 'md' | 'lg'
  discount?: number
}

export function ThemedPriceTag({
  price,
  currency = 'Rs.',
  size = 'md',
  discount
}: ThemedPriceTagProps) {
  const sizeStyles = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  }
  
  const discountedPrice = discount ? price - (price * discount / 100) : price
  
  return (
    <div className="flex items-center gap-2">
      <span className={`font-bold text-[var(--theme-primary)] ${sizeStyles[size]}`}>
        {currency} {discountedPrice.toLocaleString()}
      </span>
      {discount && (
        <span className="text-[var(--theme-text-muted)] line-through text-sm">
          {currency} {price.toLocaleString()}
        </span>
      )}
    </div>
  )
}

// ============================================================================
// THEMED MENU ITEM CARD
// ============================================================================

interface ThemedMenuItemProps {
  name: string
  price: number
  currency?: string
  description?: string
  image?: string
  isVeg?: boolean
  spiceLevel?: 'mild' | 'medium' | 'hot' | null
  prepTime?: number
  onAddToCart?: () => void
  quantity?: number
  onUpdateQuantity?: (delta: number) => void
}

export function ThemedMenuItem({
  name,
  price,
  currency = 'Rs.',
  description,
  image,
  isVeg,
  spiceLevel,
  prepTime,
  onAddToCart,
  quantity = 0,
  onUpdateQuantity
}: ThemedMenuItemProps) {
  const spiceBadges = {
    mild: { label: 'Mild', color: 'success' as const },
    medium: { label: 'Medium', color: 'warning' as const },
    hot: { label: 'Hot', color: 'error' as const }
  }
  
  return (
    <ThemedCard hover className="flex gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-semibold text-[var(--theme-text)] truncate pr-2">{name}</h3>
          {isVeg !== undefined && (
            <span className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
              isVeg ? 'border-green-500' : 'border-red-500'
            }`}>
              <span className={`w-2.5 h-2.5 rounded-full ${isVeg ? 'bg-green-500' : 'bg-red-500'}`} />
            </span>
          )}
        </div>
        
        {description && (
          <p className="text-sm text-[var(--theme-text-muted)] line-clamp-2 mb-2">{description}</p>
        )}
        
        <div className="flex items-center gap-2 flex-wrap mb-2">
          {spiceLevel && (
            <ThemedBadge variant={spiceBadges[spiceLevel].color}>
              {spiceBadges[spiceLevel].label}
            </ThemedBadge>
          )}
          {prepTime && (
            <span className="text-xs text-[var(--theme-text-muted)] flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" strokeWidth={2} />
                <path strokeLinecap="round" d="M12 6v6l4 2" strokeWidth={2} />
              </svg>
              {prepTime}m
            </span>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <ThemedPriceTag price={price} currency={currency} />
          
          {quantity > 0 ? (
            <div className="flex items-center bg-[var(--theme-surface)] rounded-[var(--theme-radius-lg)] border border-[var(--theme-border)]">
              <button
                onClick={() => onUpdateQuantity?.(-1)}
                className="px-3 py-1.5 text-[var(--theme-text-muted)] hover:text-[var(--theme-primary)] transition-colors"
              >
                -
              </button>
              <span className="px-2 font-medium text-[var(--theme-text)]">{quantity}</span>
              <button
                onClick={() => onUpdateQuantity?.(1)}
                className="px-3 py-1.5 text-[var(--theme-text-muted)] hover:text-[var(--theme-primary)] transition-colors"
              >
                +
              </button>
            </div>
          ) : (
            <ThemedButton size="sm" onClick={onAddToCart}>
              Add
            </ThemedButton>
          )}
        </div>
      </div>
      
      {image && (
        <img
          src={image}
          alt={name}
          className="w-24 h-24 rounded-[var(--theme-radius-lg)] object-cover flex-shrink-0"
        />
      )}
    </ThemedCard>
  )
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  ThemedButton,
  ThemedCard,
  ThemedBadge,
  ThemedInput,
  ThemedHeader,
  ThemedCategoryPill,
  ThemedPriceTag,
  ThemedMenuItem
}
