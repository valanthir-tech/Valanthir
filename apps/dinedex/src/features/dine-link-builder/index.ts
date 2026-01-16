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

// Constants
export * from './constants'

// Hooks
export { useDineLinkBuilder, useDineLinkPublic } from './hooks'

// Utility Functions
export * from './utils'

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
