/**
 * Reusable Color System
 * 
 * This file provides a centralized color system for the entire application.
 * Change colors here to update the entire project's color scheme.
 * 
 * Usage:
 *   import { colors } from '@/lib/colors'
 *   className={colors.primary.bg}
 *   className={colors.badge.role}
 */

/**
 * Color Palette Configuration
 * Update these values to change the entire project's color scheme
 * 
 * Main Brand Colors:
 * - Primary: #F97316 (Orange)
 * - Secondary: #EF4444 (Red)
 * - Gradient: 90deg linear (vertical, top to bottom)
 */
export const colorConfig = {
  // Primary brand color - #F97316 (Orange)
  primary: {
    base: '#F97316', // Exact brand color
    light: '#fff7ed', // orange-50
    lighter: '#ffedd5', // orange-100
    medium: '#fed7aa', // orange-200
    dark: '#ea580c', // orange-600
    darker: '#c2410c', // orange-700
  },
  
  // Secondary brand color - #EF4444 (Red)
  secondary: {
    base: '#EF4444', // Exact brand color
    light: '#fef2f2', // red-50
    lighter: '#fee2e2', // red-100
    medium: '#fecaca', // red-200
    dark: '#dc2626', // red-600
    darker: '#b91c1c', // red-700
  },
  
  // Gradient combinations - 90deg (vertical, top to bottom)
  gradient: {
    primary: 'from-[#F97316] to-[#EF4444]', // 90deg vertical gradient
    primaryAlt: 'from-[#F97316] to-amber-600',
    light: 'from-orange-200 to-red-200',
    subtle: 'from-orange-100 to-red-100',
    warning: 'from-yellow-500 to-amber-600',
  },
  
  // Status colors
  status: {
    success: 'green-500',
    successLight: 'green-50',
    successDark: 'green-600',
    warning: 'yellow-500',
    warningLight: 'yellow-50',
    warningDark: 'yellow-600',
    error: 'red-500',
    errorLight: 'red-50',
    errorDark: 'red-600',
    info: 'blue-500',
    infoLight: 'blue-50',
    infoDark: 'blue-600',
  },
  
  // Neutral colors
  neutral: {
    white: 'white',
    gray50: 'gray-50',
    gray100: 'gray-100',
    gray200: 'gray-200',
    gray300: 'gray-300',
    gray400: 'gray-400',
    gray500: 'gray-500',
    gray600: 'gray-600',
    gray700: 'gray-700',
    gray800: 'gray-800',
    gray900: 'gray-900',
  },
}

/**
 * Pre-built Tailwind class combinations for common use cases
 * These can be used directly in className attributes
 * 
 * Using exact brand colors: #F97316 (primary) and #EF4444 (secondary)
 * Gradients use 90deg (vertical, top to bottom)
 */
export const colors = {
  // Background colors - Using exact brand colors
  bg: {
    primary: 'bg-[#F97316]', // Exact brand color
    primaryLight: 'bg-orange-50',
    primaryLighter: 'bg-orange-100',
    primaryDark: 'bg-orange-600',
    secondary: 'bg-[#EF4444]', // Exact brand color
    secondaryLight: 'bg-red-50',
    secondaryLighter: 'bg-red-100',
    secondaryDark: 'bg-red-600',
    white: 'bg-white',
    gray50: 'bg-gray-50',
    gray100: 'bg-gray-100',
    gray200: 'bg-gray-200',
  },
  
  // Text colors - Using exact brand colors
  text: {
    primary: 'text-[#F97316]', // Exact brand color
    primaryDark: 'text-orange-600',
    primaryDarker: 'text-orange-700',
    secondary: 'text-[#EF4444]', // Exact brand color
    secondaryDark: 'text-red-600',
    secondaryDarker: 'text-red-700',
    white: 'text-white',
    gray400: 'text-gray-400',
    gray500: 'text-gray-500',
    gray600: 'text-gray-600',
    gray700: 'text-gray-700',
    gray900: 'text-gray-900',
  },
  
  // Border colors - Using exact brand colors
  border: {
    primary: 'border-[#F97316]', // Exact brand color
    primaryLight: 'border-orange-200',
    primaryDark: 'border-orange-600',
    secondary: 'border-[#EF4444]', // Exact brand color
    secondaryLight: 'border-red-200',
    secondaryDark: 'border-red-600',
    gray200: 'border-gray-200',
    gray300: 'border-gray-300',
  },
  
  // Gradient backgrounds - 90deg (vertical, top to bottom)
  gradient: {
    primary: 'bg-gradient-to-b from-[#F97316] to-[#EF4444]', // 90deg vertical gradient
    primaryAlt: 'bg-gradient-to-br from-[#F97316] to-amber-600',
    primaryVertical: 'bg-gradient-to-b from-[#F97316] to-[#EF4444]', // 90deg vertical
    light: 'bg-gradient-to-b from-orange-200 to-red-200',
    subtle: 'bg-gradient-to-b from-orange-100 to-red-100',
    warning: 'bg-gradient-to-br from-yellow-500 to-amber-600',
  },
  
  // Hover states
  hover: {
    primary: 'hover:bg-orange-600',
    primaryLight: 'hover:bg-orange-100',
    secondary: 'hover:bg-red-600',
    borderPrimary: 'hover:border-orange-600',
    borderPrimaryLight: 'hover:border-orange-300',
    textPrimary: 'hover:text-orange-600',
  },
  
  // Active states
  active: {
    primary: 'active:bg-orange-700',
    secondary: 'active:bg-red-700',
  },
  
  // Badge/Status colors
  badge: {
    role: 'bg-orange-50 text-orange-700 border border-orange-200',
    success: 'bg-green-50 text-green-700 border border-green-300',
    warning: 'bg-yellow-50 text-yellow-700 border border-yellow-300',
    error: 'bg-red-50 text-red-700 border border-red-300',
    info: 'bg-blue-50 text-blue-700 border border-blue-300',
  },
  
  // Button variants - Using exact brand colors
  button: {
    primary: 'bg-[#F97316] hover:bg-orange-600 active:bg-orange-700 text-white',
    primaryOutline: 'border-[#F97316] text-[#F97316] hover:bg-orange-50',
    secondary: 'bg-[#EF4444] hover:bg-red-600 active:bg-red-700 text-white',
    secondaryOutline: 'border-[#EF4444] text-[#EF4444] hover:bg-red-50',
    ghost: 'text-[#F97316] hover:bg-orange-50',
  },
  
  // Card/Container colors
  card: {
    default: 'bg-white border-gray-200',
    primary: 'bg-orange-50 border-orange-200',
    elevated: 'bg-white border-gray-200 shadow-sm',
  },
  
  // Status indicators - Using exact brand colors
  indicator: {
    success: 'bg-green-500',
    warning: 'bg-yellow-500',
    error: 'bg-[#EF4444]', // Exact brand color
    info: 'bg-blue-500',
    primary: 'bg-[#F97316]', // Exact brand color
  },
}

/**
 * Helper function to build custom color classes
 * Returns pre-defined color classes based on type and variant
 * 
 * @example
 * buildColor('bg', 'primary', 'light') // returns 'bg-orange-50'
 * buildColor('text', 'primary') // returns 'text-orange-500'
 */
export function buildColor(
  type: 'bg' | 'text' | 'border',
  colorKey: 'primary' | 'secondary',
  variant: 'base' | 'light' | 'lighter' | 'dark' | 'darker' = 'base'
): string {
  const colorMap: Record<string, Record<string, Record<string, string>>> = {
    bg: {
      primary: {
        base: 'bg-[#F97316]', // Exact brand color
        light: 'bg-orange-50',
        lighter: 'bg-orange-100',
        dark: 'bg-orange-600',
        darker: 'bg-orange-700',
      },
      secondary: {
        base: 'bg-[#EF4444]', // Exact brand color
        light: 'bg-red-50',
        lighter: 'bg-red-100',
        dark: 'bg-red-600',
        darker: 'bg-red-700',
      },
    },
    text: {
      primary: {
        base: 'text-[#F97316]', // Exact brand color
        light: 'text-orange-50',
        lighter: 'text-orange-100',
        dark: 'text-orange-600',
        darker: 'text-orange-700',
      },
      secondary: {
        base: 'text-[#EF4444]', // Exact brand color
        light: 'text-red-50',
        lighter: 'text-red-100',
        dark: 'text-red-600',
        darker: 'text-red-700',
      },
    },
    border: {
      primary: {
        base: 'border-[#F97316]', // Exact brand color
        light: 'border-orange-200',
        lighter: 'border-orange-100',
        dark: 'border-orange-600',
        darker: 'border-orange-700',
      },
      secondary: {
        base: 'border-[#EF4444]', // Exact brand color
        light: 'border-red-200',
        lighter: 'border-red-100',
        dark: 'border-red-600',
        darker: 'border-red-700',
      },
    },
  }
  
  return colorMap[type]?.[colorKey]?.[variant] || colorMap[type]?.[colorKey]?.base || ''
}

/**
 * Get color value for inline styles (if needed)
 * Returns the actual hex/rgb value
 */
export function getColorValue(
  colorKey: 'primary' | 'secondary',
  variant: 'base' | 'light' | 'dark' = 'base'
): string {
  // Map to exact brand color values
  const colorMap: Record<string, Record<string, string>> = {
    primary: {
      base: '#F97316', // Exact brand color
      light: '#fff7ed', // orange-50
      dark: '#ea580c', // orange-600
    },
    secondary: {
      base: '#EF4444', // Exact brand color
      light: '#fef2f2', // red-50
      dark: '#dc2626', // red-600
    },
  }
  
  return colorMap[colorKey]?.[variant] || colorMap.primary.base
}

/**
 * Helper function to get gradient class with exact brand colors
 * Returns 90deg (vertical, top to bottom) gradient using #F97316 and #EF4444
 * 
 * @example
 * getBrandGradient() // returns 'bg-gradient-to-b from-[#F97316] to-[#EF4444]'
 */
export function getBrandGradient(): string {
  return 'bg-gradient-to-b from-[#F97316] to-[#EF4444]'
}

/**
 * Type exports for TypeScript support
 */
export type ColorVariant = 'base' | 'light' | 'lighter' | 'medium' | 'dark' | 'darker'
export type ColorType = 'primary' | 'secondary'
export type ColorUsage = 'bg' | 'text' | 'border'

