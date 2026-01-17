// ============================================================================
// Shared Theme System - Types
// Ensures visual consistency between DineLink Website and QR Menu
// ============================================================================

// ============================================================================
// CORE THEME INTERFACE
// ============================================================================

export interface RestaurantTheme {
  // Brand Identity
  brandName: string
  logoUrl?: string | null
  faviconUrl?: string | null
  
  // Color Palette
  colors: ThemeColors
  
  // Typography
  typography: ThemeTypography
  
  // Layout & Style
  style: ThemeStyle
}

export interface ThemeColors {
  primary: string          // Main brand color (buttons, active states)
  primaryDark: string      // Darker variant (hover states)
  primaryLight: string     // Lighter variant (backgrounds)
  secondary: string        // Secondary actions
  accent: string           // Highlights, badges
  background: string       // Page background
  surface: string          // Card/component backgrounds
  text: string             // Primary text
  textMuted: string        // Secondary text
  border: string           // Borders and dividers
  success: string          // Success states (green)
  warning: string          // Warning states (yellow)
  error: string            // Error states (red)
}

export interface ThemeTypography {
  headingFont: ThemeFontFamily      // Font for headings
  bodyFont: ThemeFontFamily         // Font for body text
  fontSize: ThemeFontSize
}

export interface ThemeStyle {
  borderRadius: ThemeBorderRadius
  cardStyle: ThemeCardStyle
  buttonStyle: ThemeButtonStyle
  enableAnimations: boolean
  enableShadows: boolean
}

// ============================================================================
// THEME OPTION TYPES
// ============================================================================

export type ThemeFontFamily = 
  | 'Urbanist' 
  | 'Inter' 
  | 'Poppins' 
  | 'Roboto' 
  | 'Playfair Display' 
  | 'Montserrat' 
  | 'Open Sans' 
  | 'Lato' 
  | 'Raleway'
  | 'Nunito'

export type ThemeFontSize = 'sm' | 'md' | 'lg'

export type ThemeBorderRadius = 'none' | 'small' | 'medium' | 'large' | 'full'

export type ThemeCardStyle = 'flat' | 'elevated' | 'outlined' | 'glass'

export type ThemeButtonStyle = 'solid' | 'gradient' | 'outline'

export type ThemePresetKey = 'orange' | 'green' | 'blue' | 'purple' | 'red' | 'dark' | 'custom'

// ============================================================================
// THEME PRESET TYPE
// ============================================================================

export interface ThemePreset {
  key: ThemePresetKey
  name: string
  description: string
  colors: ThemeColors
  preview: {
    primary: string
    secondary: string
    background: string
  }
}

// ============================================================================
// CSS VARIABLES TYPE
// ============================================================================

export interface ThemeCSSVariables {
  // Primary colors
  '--theme-primary': string
  '--theme-primary-dark': string
  '--theme-primary-light': string
  '--theme-primary-rgb': string
  '--theme-secondary': string
  '--theme-accent': string
  
  // Background colors
  '--theme-bg': string
  '--theme-surface': string
  
  // Text colors
  '--theme-text': string
  '--theme-text-muted': string
  '--theme-border': string
  
  // Status colors
  '--theme-success': string
  '--theme-warning': string
  '--theme-error': string
  
  // Typography
  '--theme-font-heading': string
  '--theme-font-body': string
  '--theme-font-size-base': string
  
  // Border radius
  '--theme-radius-sm': string
  '--theme-radius-md': string
  '--theme-radius-lg': string
  '--theme-radius-xl': string
  '--theme-radius-full': string
  
  // Shadows
  '--theme-shadow-sm': string
  '--theme-shadow-md': string
  '--theme-shadow-lg': string
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

export type ThemeUpdate = DeepPartial<RestaurantTheme>
