// ============================================================================
// Theme Presets - Pre-configured themes matching QR Menu UI
// ============================================================================

import type { ThemeColors, ThemePreset, RestaurantTheme } from '../types/shared-theme'

// ============================================================================
// COLOR PRESETS
// ============================================================================

export const THEME_COLOR_PRESETS: Record<string, ThemeColors> = {
  // Orange Theme (Default - matches current QR Menu)
  orange: {
    primary: '#f97316',      // orange-500
    primaryDark: '#ea580c',  // orange-600
    primaryLight: '#fff7ed', // orange-50
    secondary: '#ef4444',    // red-500
    accent: '#fb923c',       // orange-400
    background: '#fafafa',   // gray-50
    surface: '#ffffff',
    text: '#171717',         // neutral-900
    textMuted: '#737373',    // neutral-500
    border: '#e5e5e5',       // neutral-200
    success: '#22c55e',      // green-500
    warning: '#eab308',      // yellow-500
    error: '#ef4444'         // red-500
  },

  // Green Theme (Eco/Organic restaurants)
  green: {
    primary: '#22c55e',      // green-500
    primaryDark: '#16a34a',  // green-600
    primaryLight: '#f0fdf4', // green-50
    secondary: '#10b981',    // emerald-500
    accent: '#4ade80',       // green-400
    background: '#fafafa',
    surface: '#ffffff',
    text: '#171717',
    textMuted: '#737373',
    border: '#e5e5e5',
    success: '#22c55e',
    warning: '#eab308',
    error: '#ef4444'
  },

  // Blue Theme (Seafood/Modern restaurants)
  blue: {
    primary: '#3b82f6',      // blue-500
    primaryDark: '#2563eb',  // blue-600
    primaryLight: '#eff6ff', // blue-50
    secondary: '#0ea5e9',    // sky-500
    accent: '#60a5fa',       // blue-400
    background: '#fafafa',
    surface: '#ffffff',
    text: '#171717',
    textMuted: '#737373',
    border: '#e5e5e5',
    success: '#22c55e',
    warning: '#eab308',
    error: '#ef4444'
  },

  // Purple Theme (Premium/Upscale restaurants)
  purple: {
    primary: '#8b5cf6',      // violet-500
    primaryDark: '#7c3aed',  // violet-600
    primaryLight: '#f5f3ff', // violet-50
    secondary: '#a855f7',    // purple-500
    accent: '#a78bfa',       // violet-400
    background: '#fafafa',
    surface: '#ffffff',
    text: '#171717',
    textMuted: '#737373',
    border: '#e5e5e5',
    success: '#22c55e',
    warning: '#eab308',
    error: '#ef4444'
  },

  // Red Theme (Fast food/Bold restaurants)
  red: {
    primary: '#ef4444',      // red-500
    primaryDark: '#dc2626',  // red-600
    primaryLight: '#fef2f2', // red-50
    secondary: '#f97316',    // orange-500
    accent: '#f87171',       // red-400
    background: '#fafafa',
    surface: '#ffffff',
    text: '#171717',
    textMuted: '#737373',
    border: '#e5e5e5',
    success: '#22c55e',
    warning: '#eab308',
    error: '#ef4444'
  },

  // Dark Theme (Bar/Nightlife restaurants)
  dark: {
    primary: '#f97316',      // Keep orange for contrast
    primaryDark: '#ea580c',
    primaryLight: '#431407', // Dark orange tint
    secondary: '#ef4444',
    accent: '#fb923c',
    background: '#0a0a0a',   // Near black
    surface: '#171717',      // Dark gray
    text: '#fafafa',         // Light text
    textMuted: '#a3a3a3',    // Muted light text
    border: '#262626',       // Dark border
    success: '#22c55e',
    warning: '#eab308',
    error: '#ef4444'
  }
}

// ============================================================================
// THEME PRESETS WITH METADATA
// ============================================================================

export const THEME_PRESETS: ThemePreset[] = [
  {
    key: 'orange',
    name: 'Orange',
    description: 'Warm and energetic - perfect for casual dining',
    colors: THEME_COLOR_PRESETS.orange,
    preview: {
      primary: '#f97316',
      secondary: '#ef4444',
      background: '#fafafa'
    }
  },
  {
    key: 'green',
    name: 'Green',
    description: 'Fresh and natural - ideal for organic/healthy restaurants',
    colors: THEME_COLOR_PRESETS.green,
    preview: {
      primary: '#22c55e',
      secondary: '#10b981',
      background: '#fafafa'
    }
  },
  {
    key: 'blue',
    name: 'Blue',
    description: 'Cool and modern - great for seafood or contemporary spots',
    colors: THEME_COLOR_PRESETS.blue,
    preview: {
      primary: '#3b82f6',
      secondary: '#0ea5e9',
      background: '#fafafa'
    }
  },
  {
    key: 'purple',
    name: 'Purple',
    description: 'Elegant and premium - suited for upscale dining',
    colors: THEME_COLOR_PRESETS.purple,
    preview: {
      primary: '#8b5cf6',
      secondary: '#a855f7',
      background: '#fafafa'
    }
  },
  {
    key: 'red',
    name: 'Red',
    description: 'Bold and exciting - perfect for fast food & pizzerias',
    colors: THEME_COLOR_PRESETS.red,
    preview: {
      primary: '#ef4444',
      secondary: '#f97316',
      background: '#fafafa'
    }
  },
  {
    key: 'dark',
    name: 'Dark',
    description: 'Sophisticated and moody - ideal for bars & nightlife',
    colors: THEME_COLOR_PRESETS.dark,
    preview: {
      primary: '#f97316',
      secondary: '#ef4444',
      background: '#0a0a0a'
    }
  }
]

// ============================================================================
// DEFAULT THEME (Orange - matches current QR Menu)
// ============================================================================

export const DEFAULT_RESTAURANT_THEME: RestaurantTheme = {
  brandName: 'Restaurant',
  logoUrl: null,
  faviconUrl: null,
  colors: THEME_COLOR_PRESETS.orange,
  typography: {
    headingFont: 'Urbanist',
    bodyFont: 'Urbanist',
    fontSize: 'md'
  },
  style: {
    borderRadius: 'large',
    cardStyle: 'elevated',
    buttonStyle: 'gradient',
    enableAnimations: true,
    enableShadows: true
  }
}

// ============================================================================
// FONT OPTIONS
// ============================================================================

export const FONT_OPTIONS = [
  { value: 'Urbanist', label: 'Urbanist', preview: 'Modern & Clean' },
  { value: 'Inter', label: 'Inter', preview: 'Professional' },
  { value: 'Poppins', label: 'Poppins', preview: 'Friendly & Round' },
  { value: 'Roboto', label: 'Roboto', preview: 'Classic & Readable' },
  { value: 'Playfair Display', label: 'Playfair Display', preview: 'Elegant & Serif' },
  { value: 'Montserrat', label: 'Montserrat', preview: 'Bold & Modern' },
  { value: 'Open Sans', label: 'Open Sans', preview: 'Clear & Neutral' },
  { value: 'Lato', label: 'Lato', preview: 'Warm & Balanced' },
  { value: 'Raleway', label: 'Raleway', preview: 'Stylish & Light' },
  { value: 'Nunito', label: 'Nunito', preview: 'Soft & Rounded' }
]

// ============================================================================
// BORDER RADIUS OPTIONS
// ============================================================================

export const BORDER_RADIUS_OPTIONS = [
  { value: 'none', label: 'None', description: 'Sharp corners' },
  { value: 'small', label: 'Small', description: 'Subtle rounding' },
  { value: 'medium', label: 'Medium', description: 'Moderate rounding' },
  { value: 'large', label: 'Large', description: 'Prominent rounding' },
  { value: 'full', label: 'Full', description: 'Pill-shaped' }
]

// ============================================================================
// CARD STYLE OPTIONS
// ============================================================================

export const CARD_STYLE_OPTIONS = [
  { value: 'flat', label: 'Flat', description: 'No shadow, clean look' },
  { value: 'elevated', label: 'Elevated', description: 'Subtle shadow for depth' },
  { value: 'outlined', label: 'Outlined', description: 'Border with no fill' },
  { value: 'glass', label: 'Glass', description: 'Frosted glass effect' }
]

// ============================================================================
// BUTTON STYLE OPTIONS
// ============================================================================

export const BUTTON_STYLE_OPTIONS = [
  { value: 'solid', label: 'Solid', description: 'Single color fill' },
  { value: 'gradient', label: 'Gradient', description: 'Color gradient fill' },
  { value: 'outline', label: 'Outline', description: 'Border only' }
]
