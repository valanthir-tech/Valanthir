// ============================================================================
// DineLink Website Builder Feature
// ============================================================================
//
// A WordPress-like website builder for restaurants to create their own
// single-page website with a Bento Grid layout.
//
// Usage:
//   Admin Builder: /services/website-builder?restaurant=<id>
//   Public Website: /r/<slug>
//
// Features:
//   - Drag-and-drop block placement (15 block types)
//   - Theme customization (colors, fonts, layout)
//   - Responsive Bento Grid layout
//   - SEO settings and meta tags
//   - Publish/unpublish control
//   - Real-time preview
//
// ============================================================================

// Types
export * from './types'
export * from './types/shared-theme'

// Constants
export * from './constants'
// export * from './constants/theme-presets' // Commented out to avoid duplicate export of THEME_PRESETS

// Hooks
export { useDineLinkBuilder, useDineLinkPublic, useRestaurantTheme, usePublicRestaurantTheme } from './hooks'

// Utility Functions
export * from './utils'
// Re-export themeGenerator functions explicitly to avoid conflicts
export { generateThemeCSSVariables, hexToRgb, loadThemeFonts } from './utils/themeGenerator'

// Components
export {
  // Core Layout
  BentoGrid,
  BentoCell,

  // Block Renderer
  BlockRenderer,

  // Block Components
  LogoBlock,
  HeroBlock,
  HoursBlock,
  ContactBlock,
  // MapBlock, // DISABLED: Map feature - re-enable when Google Maps API is configured
  MenuBlock,
  AboutBlock,
  GalleryBlock,
  SocialBlock,
  OrderBlock,
  ReservationBlock,
  TestimonialsBlock,
  SpecialsBlock,
  VideoBlock,
  CustomBlock,

  // Admin Components
  DineLinkBuilder,
  DineLinkPreview,
  BlockEditor,
  ThemeCustomizer,

  // Public Components
  DineLinkPublicPage,
} from './components'

// Theme Components
export { ThemeProvider, useTheme, ThemeEditor, ThemeSettingsPage } from './components/theme'

// Shared Themed Components
export {
  ThemedButton,
  ThemedCard,
  ThemedBadge,
  ThemedInput,
  ThemedHeader,
  ThemedCategoryPill,
  ThemedPriceTag,
  ThemedMenuItem
} from './components/shared'
