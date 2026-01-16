// ============================================================================
// DineLink Website Builder - Constants
// ============================================================================

import type {
  ThemeConfig,
  BlockType,
  GridPosition,
  BlockSettings,
  LogoBlockContent,
  HeroBlockContent,
  HoursBlockContent,
  ContactBlockContent,
  MapBlockContent,
  MenuBlockContent,
  AboutBlockContent,
  GalleryBlockContent,
  SocialBlockContent,
  OrderBlockContent,
  ReservationBlockContent,
  TestimonialsBlockContent,
  SpecialsBlockContent,
  VideoBlockContent,
  CustomBlockContent,
  DayHours
} from './types'

// ============================================================================
// DEFAULT THEME (Green - matching Technexus/Valanthir branding)
// ============================================================================

export const DEFAULT_THEME: ThemeConfig = {
  // Colors
  primaryColor: '#22c55e',      // Green-500
  secondaryColor: '#16a34a',    // Green-600
  accentColor: '#4ade80',       // Green-400
  backgroundColor: '#f0fdf4',   // Green-50
  cardColor: '#ffffff',
  cardBackground: '#ffffff',    // Alias for compatibility
  textColor: '#14532d',         // Green-900
  mutedTextColor: '#166534',    // Green-800
  borderColor: '#e5e7eb',       // Gray-200
  shadowColor: 'rgba(0, 0, 0, 0.1)',

  // Typography
  headingFont: 'Urbanist',
  bodyFont: 'Urbanist',
  fontFamily: 'Urbanist',       // Alias for compatibility
  baseFontSize: '1rem',
  fontSize: 'md',               // Alias for compatibility
  headingScale: '1.25',

  // Layout
  borderRadius: 'large',
  cardStyle: 'elevated',
  shadowStyle: 'medium',
  contentPadding: 'normal',
  gridGap: 16,

  // Effects
  enableAnimations: true,
  enableHoverEffects: true,
  enableShadows: true,
}

// ============================================================================
// THEME PRESETS
// ============================================================================

export const THEME_PRESETS: Record<string, ThemeConfig> = {
  green: DEFAULT_THEME,

  blue: {
    ...DEFAULT_THEME,
    primaryColor: '#3b82f6',
    secondaryColor: '#2563eb',
    accentColor: '#60a5fa',
    backgroundColor: '#eff6ff',
    textColor: '#1e3a8a',
    mutedTextColor: '#1d4ed8',
  },

  purple: {
    ...DEFAULT_THEME,
    primaryColor: '#8b5cf6',
    secondaryColor: '#7c3aed',
    accentColor: '#a78bfa',
    backgroundColor: '#f5f3ff',
    textColor: '#4c1d95',
    mutedTextColor: '#6d28d9',
  },

  orange: {
    ...DEFAULT_THEME,
    primaryColor: '#f97316',
    secondaryColor: '#ea580c',
    accentColor: '#fb923c',
    backgroundColor: '#fff7ed',
    textColor: '#7c2d12',
    mutedTextColor: '#c2410c',
  },

  red: {
    ...DEFAULT_THEME,
    primaryColor: '#ef4444',
    secondaryColor: '#dc2626',
    accentColor: '#f87171',
    backgroundColor: '#fef2f2',
    textColor: '#7f1d1d',
    mutedTextColor: '#b91c1c',
  },

  dark: {
    ...DEFAULT_THEME,
    primaryColor: '#22c55e',
    secondaryColor: '#16a34a',
    accentColor: '#4ade80',
    backgroundColor: '#0f172a',
    cardBackground: '#1e293b',
    textColor: '#f8fafc',
    mutedTextColor: '#94a3b8',
  },

  minimal: {
    ...DEFAULT_THEME,
    primaryColor: '#18181b',
    secondaryColor: '#3f3f46',
    accentColor: '#71717a',
    backgroundColor: '#ffffff',
    cardBackground: '#fafafa',
    textColor: '#18181b',
    mutedTextColor: '#71717a',
    enableShadows: false,
    cardStyle: 'bordered',
  },
}

// ============================================================================
// GRID CONFIGURATIONS
// ============================================================================

export const GRID_CONFIGS = {
  desktop: {
    columns: 4,
    rows: 'auto' as const,
    gap: '1rem',
  },
  tablet: {
    columns: 2,
    rows: 'auto' as const,
    gap: '0.75rem',
  },
  mobile: {
    columns: 1,
    rows: 'auto' as const,
    gap: '0.5rem',
  },
}

// ============================================================================
// DEFAULT BLOCK POSITIONS (Desktop)
// ============================================================================

// Note: Using Partial because 'map' block is temporarily disabled
export const DEFAULT_BLOCK_POSITIONS: Partial<Record<BlockType, GridPosition>> = {
  logo: { column: '1 / 2', row: '1 / 2' },
  hero: { column: '2 / 4', row: '1 / 2' },
  hours: { column: '4 / 5', row: '1 / 2' },
  contact: { column: '1 / 2', row: '2 / 3' },
  // map:          { column: '2 / 3', row: '2 / 3' }, // DISABLED: Map feature
  menu: { column: '3 / 5', row: '2 / 4' },
  about: { column: '1 / 3', row: '3 / 4' },
  gallery: { column: '3 / 4', row: '4 / 5' },
  social: { column: '4 / 5', row: '4 / 5' },
  order: { column: '1 / 2', row: '4 / 5' },
  reservation: { column: '2 / 3', row: '4 / 5' },
  testimonials: { column: '1 / 3', row: '5 / 6' },
  specials: { column: '3 / 5', row: '5 / 6' },
  video: { column: '1 / 3', row: '6 / 7' },
  custom: { column: '3 / 5', row: '6 / 7' },
}

// ============================================================================
// DEFAULT BLOCK SETTINGS
// ============================================================================

export const DEFAULT_BLOCK_SETTINGS: BlockSettings = {
  scrollable: false,
  padding: 'md',
  backgroundColor: null,
  borderRadius: null,
  shadow: null,
  animation: 'fade',
}

// Blocks that should be scrollable by default
export const SCROLLABLE_BLOCKS: BlockType[] = ['menu', 'about', 'gallery', 'testimonials']

// ============================================================================
// BLOCK TYPE METADATA
// ============================================================================

export interface BlockTypeMeta {
  type: BlockType
  label: string
  description: string
  icon: string
  category: 'branding' | 'content' | 'action' | 'media'
  defaultScrollable: boolean
  minSize: { cols: number; rows: number }
  maxSize: { cols: number; rows: number }
  maxInstances?: number // Maximum number of this block type allowed
}

// Note: Using Partial because 'map' block is temporarily disabled
export const BLOCK_TYPE_META: Partial<Record<BlockType, BlockTypeMeta>> = {
  logo: {
    type: 'logo',
    label: 'Logo & Branding',
    description: 'Restaurant logo and name',
    icon: 'sparkles',
    category: 'branding',
    defaultScrollable: false,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 2, rows: 2 },
  },
  hero: {
    type: 'hero',
    label: 'Hero Image',
    description: 'Large banner image with tagline',
    icon: 'photo',
    category: 'branding',
    defaultScrollable: false,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 4, rows: 2 },
  },
  hours: {
    type: 'hours',
    label: 'Opening Hours',
    description: 'Business hours with open/closed status',
    icon: 'clock',
    category: 'content',
    defaultScrollable: true,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 2, rows: 2 },
  },
  contact: {
    type: 'contact',
    label: 'Contact Info',
    description: 'Phone, email, and address',
    icon: 'phone',
    category: 'content',
    defaultScrollable: false,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 2, rows: 2 },
  },
  // DISABLED: Map block - re-enable when Google Maps API is configured
  // map: {
  //   type: 'map',
  //   label: 'Location Map',
  //   description: 'Interactive Google Maps embed',
  //   icon: 'map-pin',
  //   category: 'content',
  //   defaultScrollable: false,
  //   minSize: { cols: 1, rows: 1 },
  //   maxSize: { cols: 3, rows: 2 },
  // },
  menu: {
    type: 'menu',
    label: 'Menu Preview',
    description: 'Scrollable menu items from DineDex',
    icon: 'menu',
    category: 'content',
    defaultScrollable: true,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 4, rows: 4 },
  },
  about: {
    type: 'about',
    label: 'About Us',
    description: 'Restaurant story and description',
    icon: 'info-circle',
    category: 'content',
    defaultScrollable: true,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 4, rows: 3 },
  },
  gallery: {
    type: 'gallery',
    label: 'Photo Gallery',
    description: 'Image gallery with scrollable grid',
    icon: 'image',
    category: 'media',
    defaultScrollable: true,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 4, rows: 3 },
  },
  social: {
    type: 'social',
    label: 'Social Links',
    description: 'Social media icons and links',
    icon: 'share',
    category: 'action',
    defaultScrollable: false,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 2, rows: 2 },
  },
  order: {
    type: 'order',
    label: 'Order Online',
    description: 'Order button with service options',
    icon: 'shopping-cart',
    category: 'action',
    defaultScrollable: false,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 2, rows: 2 },
  },
  reservation: {
    type: 'reservation',
    label: 'Reservations',
    description: 'Book a table button',
    icon: 'calendar',
    category: 'action',
    defaultScrollable: false,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 2, rows: 2 },
  },
  testimonials: {
    type: 'testimonials',
    label: 'Testimonials',
    description: 'Customer reviews and ratings',
    icon: 'star',
    category: 'content',
    defaultScrollable: true,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 4, rows: 2 },
  },
  specials: {
    type: 'specials',
    label: 'Daily Specials',
    description: 'Featured items and promotions',
    icon: 'tag',
    category: 'content',
    defaultScrollable: true,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 4, rows: 2 },
  },
  video: {
    type: 'video',
    label: 'Video',
    description: 'YouTube or promotional video',
    icon: 'play',
    category: 'media',
    defaultScrollable: false,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 4, rows: 3 },
  },
  custom: {
    type: 'custom',
    label: 'Custom Block',
    description: 'Custom HTML or text content',
    icon: 'code',
    category: 'content',
    defaultScrollable: true,
    minSize: { cols: 1, rows: 1 },
    maxSize: { cols: 4, rows: 4 },
  },
}

// ============================================================================
// DEFAULT BLOCK CONTENT
// ============================================================================

export const DEFAULT_DAY_HOURS: DayHours[] = [
  { day: 'Monday', open: '09:00', close: '22:00', isClosed: false },
  { day: 'Tuesday', open: '09:00', close: '22:00', isClosed: false },
  { day: 'Wednesday', open: '09:00', close: '22:00', isClosed: false },
  { day: 'Thursday', open: '09:00', close: '22:00', isClosed: false },
  { day: 'Friday', open: '09:00', close: '23:00', isClosed: false },
  { day: 'Saturday', open: '10:00', close: '23:00', isClosed: false },
  { day: 'Sunday', open: '10:00', close: '21:00', isClosed: false },
]

export function getDefaultBlockContent(blockType: BlockType): any {
  switch (blockType) {
    case 'logo':
      return {
        type: 'logo',
        logoUrl: '',
        restaurantName: 'Restaurant Name',
        showName: true,
        logoSize: 'md',
        alignment: 'center',
      } as LogoBlockContent

    case 'hero':
      return {
        type: 'hero',
        imageUrl: '',
        tagline: 'Welcome to our restaurant',
        overlayOpacity: 40,
        textPosition: 'center',
        ctaText: '',
        ctaLink: '',
      } as HeroBlockContent

    case 'hours':
      return {
        type: 'hours',
        title: 'Opening Hours',
        hours: DEFAULT_DAY_HOURS,
        showCurrentStatus: true,
      } as HoursBlockContent

    case 'contact':
      return {
        type: 'contact',
        phone: '',
        email: '',
        address: '',
        showIcons: true,
        layout: 'vertical',
      } as ContactBlockContent

    // DISABLED: Map block - re-enable when Google Maps API is configured
    // case 'map':
    //   return {
    //     type: 'map',
    //     latitude: 27.7172,  // Default to Kathmandu
    //     longitude: 85.3240,
    //     zoom: 15,
    //     showMarker: true,
    //     mapStyle: 'standard',
    //     address: '',
    //   } as MapBlockContent

    case 'menu':
      return {
        type: 'menu',
        title: 'Our Menu',
        showCategories: true,
        categories: [],
        itemsToShow: 6,
        showPrices: true,
        showImages: true,
        layout: 'grid',
        linkToFullMenu: true,
      } as MenuBlockContent

    case 'about':
      return {
        type: 'about',
        title: 'About Us',
        content: 'Tell your story here...',
        imageUrl: '',
        imagePosition: 'top',
      } as AboutBlockContent

    case 'gallery':
      return {
        type: 'gallery',
        title: 'Gallery',
        images: [],
        layout: 'grid',
        columns: 3,
      } as GalleryBlockContent

    case 'social':
      return {
        type: 'social',
        facebook: '',
        instagram: '',
        tiktok: '',
        youtube: '',
        twitter: '',
        googleReview: '',
        website: '',
        iconStyle: 'filled',
        iconSize: 'md',
        layout: 'horizontal',
      } as SocialBlockContent

    case 'order':
      return {
        type: 'order',
        title: 'Order Online',
        subtitle: 'Fast delivery to your doorstep',
        buttonText: 'Order Now',
        buttonStyle: 'primary',
        services: {
          delivery: true,
          takeaway: true,
          dineIn: false,
        },
        linkType: 'internal',
        externalUrl: '',
      } as OrderBlockContent

    case 'reservation':
      return {
        type: 'reservation',
        title: 'Book a Table',
        subtitle: 'Reserve your spot',
        buttonText: 'Make Reservation',
        buttonStyle: 'primary',
        linkType: 'internal',
        externalUrl: '',
        phoneNumber: '',
      } as ReservationBlockContent

    case 'testimonials':
      return {
        type: 'testimonials',
        title: 'What Our Customers Say',
        testimonials: [],
        showRating: true,
        autoScroll: false,
      } as TestimonialsBlockContent

    case 'specials':
      return {
        type: 'specials',
        title: "Today's Specials",
        specials: [],
      } as SpecialsBlockContent

    case 'video':
      return {
        type: 'video',
        videoUrl: '',
        autoplay: false,
        muted: true,
        showControls: true,
        posterUrl: '',
      } as VideoBlockContent

    case 'custom':
      return {
        type: 'custom',
        title: '',
        content: '',
        textAlign: 'left',
      } as CustomBlockContent

    default:
      return { type: blockType }
  }
}

// ============================================================================
// CSS MAPPING
// ============================================================================

export const BORDER_RADIUS_MAP: Record<string, string> = {
  none: '0',
  small: '0.25rem',
  medium: '0.5rem',
  large: '0.75rem',
  full: '9999px',
  // Aliases for backwards compatibility
  sm: '0.25rem',
  md: '0.5rem',
  lg: '0.75rem',
  xl: '1rem',
}

export const PADDING_MAP: Record<string, string> = {
  none: '0',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
}

export const GRID_GAP_MAP: Record<string, string> = {
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
}

export const FONT_SIZE_MAP: Record<string, { base: string; sm: string; lg: string }> = {
  sm: { base: '0.875rem', sm: '0.75rem', lg: '1rem' },
  md: { base: '1rem', sm: '0.875rem', lg: '1.125rem' },
  lg: { base: '1.125rem', sm: '1rem', lg: '1.25rem' },
}

export const SHADOW_MAP: Record<string, string> = {
  none: 'none',
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
}

export const CARD_STYLE_MAP: Record<string, { shadow: string; border: string; backdrop: string }> = {
  flat: { shadow: 'none', border: 'none', backdrop: 'none' },
  elevated: { shadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', border: 'none', backdrop: 'none' },
  bordered: { shadow: 'none', border: '1px solid rgb(0 0 0 / 0.1)', backdrop: 'none' },
  glass: { shadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', border: '1px solid rgb(255 255 255 / 0.2)', backdrop: 'blur(10px)' },
}

// ============================================================================
// FONT OPTIONS
// ============================================================================

export const FONT_OPTIONS = [
  { value: 'Urbanist', label: 'Urbanist' },
  { value: 'Inter', label: 'Inter' },
  { value: 'Poppins', label: 'Poppins' },
  { value: 'Roboto', label: 'Roboto' },
  { value: 'Playfair Display', label: 'Playfair Display' },
  { value: 'Montserrat', label: 'Montserrat' },
  { value: 'Open Sans', label: 'Open Sans' },
]

// ============================================================================
// STARTER TEMPLATES
// ============================================================================

export const STARTER_BLOCKS: BlockType[] = [
  'logo',
  'hero',
  'hours',
  'contact',
  'menu',
  'about',
  'social',
  'order',
]
