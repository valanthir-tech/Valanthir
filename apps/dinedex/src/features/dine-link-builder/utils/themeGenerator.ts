// ============================================================================
// Theme Generator Utilities
// Generates CSS variables from RestaurantTheme for consistent styling
// ============================================================================

import type { 
  RestaurantTheme, 
  ThemeCSSVariables,
  ThemeBorderRadius,
  ThemeFontSize 
} from '../types/shared-theme'

// ============================================================================
// HEX TO RGB CONVERTER
// ============================================================================

export function hexToRgb(hex: string): string {
  // Remove # if present
  const cleanHex = hex.replace('#', '')
  
  // Parse hex values
  const r = parseInt(cleanHex.substring(0, 2), 16)
  const g = parseInt(cleanHex.substring(2, 4), 16)
  const b = parseInt(cleanHex.substring(4, 6), 16)
  
  return `${r}, ${g}, ${b}`
}

// ============================================================================
// BORDER RADIUS GENERATOR
// ============================================================================

const BORDER_RADIUS_MAP: Record<ThemeBorderRadius, Record<string, string>> = {
  none: { sm: '0', md: '0', lg: '0', xl: '0', full: '0' },
  small: { sm: '0.125rem', md: '0.25rem', lg: '0.375rem', xl: '0.5rem', full: '9999px' },
  medium: { sm: '0.25rem', md: '0.5rem', lg: '0.75rem', xl: '1rem', full: '9999px' },
  large: { sm: '0.5rem', md: '0.75rem', lg: '1rem', xl: '1.5rem', full: '9999px' },
  full: { sm: '9999px', md: '9999px', lg: '9999px', xl: '9999px', full: '9999px' }
}

export function getBorderRadius(style: ThemeBorderRadius, size: 'sm' | 'md' | 'lg' | 'xl' | 'full'): string {
  return BORDER_RADIUS_MAP[style]?.[size] || BORDER_RADIUS_MAP.large[size]
}

// ============================================================================
// FONT SIZE GENERATOR
// ============================================================================

const FONT_SIZE_MAP: Record<ThemeFontSize, string> = {
  sm: '0.875rem',  // 14px
  md: '1rem',      // 16px
  lg: '1.125rem'   // 18px
}

export function getFontSize(size: ThemeFontSize): string {
  return FONT_SIZE_MAP[size] || FONT_SIZE_MAP.md
}

// ============================================================================
// SHADOW GENERATOR
// ============================================================================

export function generateShadows(enableShadows: boolean, primaryColor: string): Record<string, string> {
  if (!enableShadows) {
    return {
      sm: 'none',
      md: 'none',
      lg: 'none'
    }
  }
  
  const primaryRgb = hexToRgb(primaryColor)
  
  return {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: `0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)`,
    lg: `0 10px 15px -3px rgba(${primaryRgb}, 0.2), 0 4px 6px -2px rgba(0, 0, 0, 0.05)`
  }
}

// ============================================================================
// MAIN CSS VARIABLE GENERATOR
// ============================================================================

export function generateThemeCSSVariables(theme: RestaurantTheme): ThemeCSSVariables {
  const { colors, typography, style } = theme
  const shadows = generateShadows(style.enableShadows, colors.primary)
  
  return {
    // Primary colors
    '--theme-primary': colors.primary,
    '--theme-primary-dark': colors.primaryDark,
    '--theme-primary-light': colors.primaryLight,
    '--theme-primary-rgb': hexToRgb(colors.primary),
    '--theme-secondary': colors.secondary,
    '--theme-accent': colors.accent,
    
    // Background colors
    '--theme-bg': colors.background,
    '--theme-surface': colors.surface,
    
    // Text colors
    '--theme-text': colors.text,
    '--theme-text-muted': colors.textMuted,
    '--theme-border': colors.border,
    
    // Status colors
    '--theme-success': colors.success,
    '--theme-warning': colors.warning,
    '--theme-error': colors.error,
    
    // Typography
    '--theme-font-heading': typography.headingFont,
    '--theme-font-body': typography.bodyFont,
    '--theme-font-size-base': getFontSize(typography.fontSize),
    
    // Border radius
    '--theme-radius-sm': getBorderRadius(style.borderRadius, 'sm'),
    '--theme-radius-md': getBorderRadius(style.borderRadius, 'md'),
    '--theme-radius-lg': getBorderRadius(style.borderRadius, 'lg'),
    '--theme-radius-xl': getBorderRadius(style.borderRadius, 'xl'),
    '--theme-radius-full': getBorderRadius(style.borderRadius, 'full'),
    
    // Shadows
    '--theme-shadow-sm': shadows.sm,
    '--theme-shadow-md': shadows.md,
    '--theme-shadow-lg': shadows.lg
  }
}

// ============================================================================
// CSS STRING GENERATOR (For inline styles)
// ============================================================================

export function generateThemeCSSString(theme: RestaurantTheme): string {
  const variables = generateThemeCSSVariables(theme)
  
  return Object.entries(variables)
    .map(([key, value]) => `${key}: ${value};`)
    .join('\n')
}

// ============================================================================
// STYLE OBJECT GENERATOR (For React inline styles)
// ============================================================================

export function generateThemeStyleObject(theme: RestaurantTheme): React.CSSProperties {
  const variables = generateThemeCSSVariables(theme)
  
  // Convert CSS variable names to camelCase for React
  const styleObject: Record<string, string> = {}
  
  Object.entries(variables).forEach(([key, value]) => {
    styleObject[key] = value
  })
  
  return styleObject as unknown as React.CSSProperties
}

// ============================================================================
// GRADIENT GENERATOR
// ============================================================================

export function generateGradient(
  primary: string, 
  secondary: string, 
  direction: 'to-r' | 'to-br' | 'to-b' = 'to-r'
): string {
  const directionMap = {
    'to-r': 'to right',
    'to-br': 'to bottom right',
    'to-b': 'to bottom'
  }
  
  return `linear-gradient(${directionMap[direction]}, ${primary}, ${secondary})`
}

// ============================================================================
// BUTTON STYLE GENERATOR
// ============================================================================

export function generateButtonStyles(theme: RestaurantTheme): {
  primary: React.CSSProperties
  secondary: React.CSSProperties
  outline: React.CSSProperties
} {
  const { colors, style } = theme
  
  const baseStyles: React.CSSProperties = {
    borderRadius: getBorderRadius(style.borderRadius, 'lg'),
    fontFamily: theme.typography.bodyFont,
    fontWeight: 600,
    transition: 'all 0.2s ease'
  }
  
  if (style.buttonStyle === 'gradient') {
    return {
      primary: {
        ...baseStyles,
        background: generateGradient(colors.primary, colors.secondary),
        color: '#ffffff',
        border: 'none'
      },
      secondary: {
        ...baseStyles,
        background: generateGradient(colors.secondary, colors.accent),
        color: '#ffffff',
        border: 'none'
      },
      outline: {
        ...baseStyles,
        background: 'transparent',
        color: colors.primary,
        border: `2px solid ${colors.primary}`
      }
    }
  }
  
  if (style.buttonStyle === 'outline') {
    return {
      primary: {
        ...baseStyles,
        background: 'transparent',
        color: colors.primary,
        border: `2px solid ${colors.primary}`
      },
      secondary: {
        ...baseStyles,
        background: 'transparent',
        color: colors.secondary,
        border: `2px solid ${colors.secondary}`
      },
      outline: {
        ...baseStyles,
        background: 'transparent',
        color: colors.text,
        border: `2px solid ${colors.border}`
      }
    }
  }
  
  // Solid style (default)
  return {
    primary: {
      ...baseStyles,
      background: colors.primary,
      color: '#ffffff',
      border: 'none'
    },
    secondary: {
      ...baseStyles,
      background: colors.secondary,
      color: '#ffffff',
      border: 'none'
    },
    outline: {
      ...baseStyles,
      background: 'transparent',
      color: colors.primary,
      border: `2px solid ${colors.primary}`
    }
  }
}

// ============================================================================
// CARD STYLE GENERATOR
// ============================================================================

export function generateCardStyles(theme: RestaurantTheme): React.CSSProperties {
  const { colors, style } = theme
  const shadows = generateShadows(style.enableShadows, colors.primary)
  
  const baseStyles: React.CSSProperties = {
    borderRadius: getBorderRadius(style.borderRadius, 'xl'),
    background: colors.surface,
    transition: style.enableAnimations ? 'all 0.2s ease' : 'none'
  }
  
  switch (style.cardStyle) {
    case 'flat':
      return {
        ...baseStyles,
        boxShadow: 'none',
        border: 'none'
      }
    
    case 'outlined':
      return {
        ...baseStyles,
        boxShadow: 'none',
        border: `1px solid ${colors.border}`
      }
    
    case 'glass':
      return {
        ...baseStyles,
        background: `rgba(255, 255, 255, 0.8)`,
        backdropFilter: 'blur(10px)',
        border: `1px solid rgba(255, 255, 255, 0.2)`,
        boxShadow: shadows.md
      }
    
    case 'elevated':
    default:
      return {
        ...baseStyles,
        boxShadow: shadows.md,
        border: 'none'
      }
  }
}

// ============================================================================
// LOAD GOOGLE FONTS
// ============================================================================

export function loadThemeFonts(theme: RestaurantTheme): void {
  const fonts = new Set([theme.typography.headingFont, theme.typography.bodyFont])
  
  fonts.forEach(font => {
    const fontName = font.replace(/ /g, '+')
    const linkId = `font-${fontName}`
    
    // Check if already loaded
    if (document.getElementById(linkId)) return
    
    const link = document.createElement('link')
    link.id = linkId
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?family=${fontName}:wght@400;500;600;700&display=swap`
    document.head.appendChild(link)
  })
}
