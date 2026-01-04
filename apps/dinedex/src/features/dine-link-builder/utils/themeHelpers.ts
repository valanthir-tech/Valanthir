// ============================================================================
// DineLink Website Builder - Theme Helper Utilities
// ============================================================================

import type { ThemeConfig, BorderRadius, CardStyle, FontFamily } from '../types'
import { 
  BORDER_RADIUS_MAP, 
  PADDING_MAP, 
  GRID_GAP_MAP, 
  SHADOW_MAP, 
  CARD_STYLE_MAP,
  FONT_SIZE_MAP,
  DEFAULT_THEME 
} from '../constants'

// ============================================================================
// CSS VARIABLE GENERATION
// ============================================================================

/**
 * Generate CSS custom properties from theme config
 */
export function generateThemeCSSVariables(theme: ThemeConfig): Record<string, string> {
  return {
    '--dl-primary': theme.primaryColor,
    '--dl-secondary': theme.secondaryColor,
    '--dl-accent': theme.accentColor,
    '--dl-bg': theme.backgroundColor,
    '--dl-card-bg': theme.cardColor,
    '--dl-text': theme.textColor,
    '--dl-text-muted': theme.mutedTextColor,
    '--dl-font-family': `'${theme.bodyFont}', sans-serif`,
    '--dl-heading-font': theme.headingFont 
      ? `'${theme.headingFont}', serif` 
      : `'${theme.bodyFont}', sans-serif`,
    '--dl-font-size-base': FONT_SIZE_MAP[theme.baseFontSize as keyof typeof FONT_SIZE_MAP]?.base || '1rem',
    '--dl-font-size-sm': FONT_SIZE_MAP[theme.baseFontSize as keyof typeof FONT_SIZE_MAP]?.sm || '0.875rem',
    '--dl-font-size-lg': FONT_SIZE_MAP[theme.baseFontSize as keyof typeof FONT_SIZE_MAP]?.lg || '1.125rem',
    '--dl-radius': BORDER_RADIUS_MAP[theme.borderRadius] || '0.75rem',
    '--dl-gap': GRID_GAP_MAP[theme.gridGap] || '1rem',
    '--dl-shadow': theme.enableShadows 
      ? CARD_STYLE_MAP[theme.cardStyle]?.shadow || SHADOW_MAP.md 
      : 'none',
    '--dl-border': CARD_STYLE_MAP[theme.cardStyle]?.border || 'none',
    '--dl-backdrop': CARD_STYLE_MAP[theme.cardStyle]?.backdrop || 'none',
  }
}

/**
 * Convert CSS variables object to inline style string
 */
export function themeToInlineStyle(theme: ThemeConfig): React.CSSProperties {
  const variables = generateThemeCSSVariables(theme)
  return variables as unknown as React.CSSProperties
}

/**
 * Convert CSS variables object to CSS string
 */
export function themeToCSS(theme: ThemeConfig): string {
  const variables = generateThemeCSSVariables(theme)
  return Object.entries(variables)
    .map(([key, value]) => `${key}: ${value};`)
    .join('\n')
}

// ============================================================================
// COLOR UTILITIES
// ============================================================================

/**
 * Convert hex color to RGB values
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null
}

/**
 * Convert RGB to hex
 */
export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')
}

/**
 * Get contrasting text color (black or white) for a background color
 */
export function getContrastColor(backgroundColor: string): string {
  const rgb = hexToRgb(backgroundColor)
  if (!rgb) return '#000000'
  
  // Calculate luminance
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255
  return luminance > 0.5 ? '#000000' : '#ffffff'
}

/**
 * Lighten a color by percentage
 */
export function lightenColor(hex: string, percent: number): string {
  const rgb = hexToRgb(hex)
  if (!rgb) return hex
  
  const amount = Math.round(255 * (percent / 100))
  const r = Math.min(255, rgb.r + amount)
  const g = Math.min(255, rgb.g + amount)
  const b = Math.min(255, rgb.b + amount)
  
  return rgbToHex(r, g, b)
}

/**
 * Darken a color by percentage
 */
export function darkenColor(hex: string, percent: number): string {
  const rgb = hexToRgb(hex)
  if (!rgb) return hex
  
  const amount = Math.round(255 * (percent / 100))
  const r = Math.max(0, rgb.r - amount)
  const g = Math.max(0, rgb.g - amount)
  const b = Math.max(0, rgb.b - amount)
  
  return rgbToHex(r, g, b)
}

/**
 * Add opacity to a hex color
 */
export function addOpacity(hex: string, opacity: number): string {
  const rgb = hexToRgb(hex)
  if (!rgb) return hex
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`
}

// ============================================================================
// THEME VALIDATION & MERGING
// ============================================================================

/**
 * Validate a theme config object
 */
export function validateTheme(theme: Partial<ThemeConfig>): boolean {
  const requiredColors = [
    'primaryColor',
    'secondaryColor',
    'accentColor',
    'backgroundColor',
    'textColor',
  ]

  for (const color of requiredColors) {
    if (theme[color as keyof ThemeConfig] && 
        !/^#[0-9A-Fa-f]{6}$/.test(theme[color as keyof ThemeConfig] as string)) {
      return false
    }
  }

  return true
}

/**
 * Merge partial theme with default theme
 */
export function mergeWithDefaultTheme(partial: Partial<ThemeConfig>): ThemeConfig {
  return {
    ...DEFAULT_THEME,
    ...partial,
  }
}

/**
 * Get complementary colors from primary color
 */
export function generateColorPalette(primaryColor: string): {
  primary: string
  secondary: string
  accent: string
  background: string
  text: string
} {
  return {
    primary: primaryColor,
    secondary: darkenColor(primaryColor, 10),
    accent: lightenColor(primaryColor, 20),
    background: lightenColor(primaryColor, 45),
    text: darkenColor(primaryColor, 40),
  }
}

// ============================================================================
// STYLE HELPERS
// ============================================================================

/**
 * Get border radius CSS value
 */
export function getBorderRadius(radius: BorderRadius | null | undefined): string {
  if (!radius) return BORDER_RADIUS_MAP.lg
  return BORDER_RADIUS_MAP[radius] || BORDER_RADIUS_MAP.lg
}

/**
 * Get card styles based on card style type
 */
export function getCardStyles(
  cardStyle: CardStyle,
  theme: ThemeConfig
): React.CSSProperties {
  const styles = CARD_STYLE_MAP[cardStyle]
  
  return {
    backgroundColor: theme.cardColor,
    boxShadow: theme.enableShadows ? styles.shadow : 'none',
    border: styles.border,
    backdropFilter: styles.backdrop !== 'none' ? styles.backdrop : undefined,
    borderRadius: BORDER_RADIUS_MAP[theme.borderRadius],
  }
}

/**
 * Get animation class based on theme settings
 */
export function getAnimationClass(
  animation: string | null | undefined,
  enableAnimations: boolean
): string {
  if (!enableAnimations || !animation || animation === 'none') {
    return ''
  }
  
  const animationMap: Record<string, string> = {
    fade: 'animate-fadeIn',
    slide: 'animate-slideUp',
    scale: 'animate-scaleIn',
  }
  
  return animationMap[animation] || ''
}

/**
 * Get hover class based on theme settings
 */
export function getHoverClass(enableHoverEffects: boolean): string {
  if (!enableHoverEffects) return ''
  return 'transition-all duration-200 hover:scale-[1.02] hover:shadow-lg'
}

// ============================================================================
// FONT LOADING
// ============================================================================

/**
 * Get Google Fonts URL for a font family
 */
export function getGoogleFontUrl(fontFamily: FontFamily): string {
  const fontWeights = '400;500;600;700'
  const encodedFont = encodeURIComponent(fontFamily)
  return `https://fonts.googleapis.com/css2?family=${encodedFont}:wght@${fontWeights}&display=swap`
}

/**
 * Load a Google Font dynamically
 */
export function loadGoogleFont(fontFamily: FontFamily): void {
  const url = getGoogleFontUrl(fontFamily)
  
  // Check if already loaded
  const existingLink = document.querySelector(`link[href="${url}"]`)
  if (existingLink) return
  
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = url
  document.head.appendChild(link)
}

/**
 * Load all fonts needed for a theme
 */
export function loadThemeFonts(theme: ThemeConfig): void {
  loadGoogleFont(theme.bodyFont)
  if (theme.headingFont && theme.headingFont !== theme.bodyFont) {
    loadGoogleFont(theme.headingFont)
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export const themeHelpers = {
  generateThemeCSSVariables,
  themeToInlineStyle,
  themeToCSS,
  hexToRgb,
  rgbToHex,
  getContrastColor,
  lightenColor,
  darkenColor,
  addOpacity,
  validateTheme,
  mergeWithDefaultTheme,
  generateColorPalette,
  getBorderRadius,
  getCardStyles,
  getAnimationClass,
  getHoverClass,
  getGoogleFontUrl,
  loadGoogleFont,
  loadThemeFonts,
}
