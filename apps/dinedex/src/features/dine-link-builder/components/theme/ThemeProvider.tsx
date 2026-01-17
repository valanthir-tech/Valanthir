// ============================================================================
// ThemeProvider - Provides theme context to all child components
// Ensures visual consistency between DineLink Website and QR Menu
// ============================================================================

import React, { createContext, useContext, useMemo, useEffect } from 'react'
import type { RestaurantTheme, ThemeCSSVariables } from '../../types/shared-theme'
import { generateThemeCSSVariables, loadThemeFonts, generateThemeStyleObject } from '../../utils/themeGenerator'
import { DEFAULT_RESTAURANT_THEME } from '../../constants/theme-presets'

// ============================================================================
// CONTEXT TYPES
// ============================================================================

interface ThemeContextValue {
  theme: RestaurantTheme
  cssVariables: ThemeCSSVariables
  isDarkMode: boolean
}

// ============================================================================
// CONTEXT
// ============================================================================

const ThemeContext = createContext<ThemeContextValue | null>(null)

// ============================================================================
// PROVIDER PROPS
// ============================================================================

interface ThemeProviderProps {
  theme?: RestaurantTheme | null
  children: React.ReactNode
  className?: string
}

// ============================================================================
// THEME PROVIDER COMPONENT
// ============================================================================

export function ThemeProvider({ 
  theme: providedTheme, 
  children,
  className = ''
}: ThemeProviderProps) {
  // Use provided theme or fall back to default
  const theme = providedTheme || DEFAULT_RESTAURANT_THEME
  
  // Generate CSS variables
  const cssVariables = useMemo(() => generateThemeCSSVariables(theme), [theme])
  
  // Generate style object for the wrapper
  const styleObject = useMemo(() => generateThemeStyleObject(theme), [theme])
  
  // Detect if dark mode based on background color
  const isDarkMode = useMemo(() => {
    const bgColor = theme.colors.background
    // Simple dark mode detection based on background luminance
    const hex = bgColor.replace('#', '')
    const r = parseInt(hex.substring(0, 2), 16)
    const g = parseInt(hex.substring(2, 4), 16)
    const b = parseInt(hex.substring(4, 6), 16)
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
    return luminance < 0.5
  }, [theme.colors.background])
  
  // Load custom fonts
  useEffect(() => {
    loadThemeFonts(theme)
  }, [theme])
  
  // Context value
  const contextValue = useMemo(() => ({
    theme,
    cssVariables,
    isDarkMode
  }), [theme, cssVariables, isDarkMode])
  
  return (
    <ThemeContext.Provider value={contextValue}>
      <div 
        className={`theme-root ${isDarkMode ? 'dark-mode' : 'light-mode'} ${className}`}
        style={{
          ...styleObject,
          fontFamily: `${theme.typography.bodyFont}, sans-serif`,
          backgroundColor: 'var(--theme-bg)',
          color: 'var(--theme-text)'
        }}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  )
}

// ============================================================================
// HOOK
// ============================================================================

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  
  if (!context) {
    // Return default theme if not within provider (for safety)
    console.warn('useTheme must be used within ThemeProvider. Using default theme.')
    return {
      theme: DEFAULT_RESTAURANT_THEME,
      cssVariables: generateThemeCSSVariables(DEFAULT_RESTAURANT_THEME),
      isDarkMode: false
    }
  }
  
  return context
}

// ============================================================================
// UTILITY HOOK - Get specific theme colors
// ============================================================================

export function useThemeColors() {
  const { theme } = useTheme()
  return theme.colors
}

// ============================================================================
// UTILITY HOOK - Get theme styles
// ============================================================================

export function useThemeStyles() {
  const { theme } = useTheme()
  return theme.style
}

// ============================================================================
// UTILITY HOOK - Get typography settings
// ============================================================================

export function useThemeTypography() {
  const { theme } = useTheme()
  return theme.typography
}

export default ThemeProvider
