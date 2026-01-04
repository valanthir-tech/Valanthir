// ============================================================================
// DineLink Website Builder - TypeScript Types
// ============================================================================

// ============================================================================
// DATABASE TYPES
// ============================================================================

export interface DineLinkWebsite {
  id: string
  restaurant_id: string
  slug: string
  subdomain?: string | null
  custom_domain?: string | null
  custom_domain_verified: boolean
  site_title?: string | null
  tagline?: string | null
  logo_url?: string | null
  favicon_url?: string | null
  theme: ThemeConfig
  grid_layout: GridLayoutConfig[]
  meta_title?: string | null
  meta_description?: string | null
  og_image_url?: string | null
  is_published: boolean
  show_branding?: boolean
  restaurant_name?: string
  seo_title?: string | null
  seo_description?: string | null
  created_at: string
  updated_at: string
}

export interface DineLinkBlock {
  id: string
  website_id: string
  block_type: BlockType
  grid_column: string
  grid_row: string
  mobile_grid_column: string
  mobile_grid_row: string
  mobile_order: number
  content: BlockContent
  settings: BlockSettings
  is_visible: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface CustomDomainVerification {
  id: string
  website_id: string
  domain: string
  verification_token: string
  verification_method: 'dns_txt' | 'dns_cname' | 'http'
  verified_at?: string | null
  expires_at: string
  created_at: string
}

// ============================================================================
// THEME TYPES
// ============================================================================

export interface ThemeConfig {
  // Colors
  primaryColor: string
  secondaryColor: string
  accentColor: string
  backgroundColor: string
  cardColor: string  // Card background color
  cardBackground: string  // Alias for cardColor (for compatibility)
  textColor: string
  mutedTextColor: string
  borderColor: string
  shadowColor: string
  
  // Typography
  headingFont: FontFamily
  bodyFont: FontFamily
  fontFamily: FontFamily  // Alias for bodyFont (primary font)
  baseFontSize: string
  fontSize: FontSize  // Alias for baseFontSize category
  headingScale: string
  
  // Layout
  borderRadius: BorderRadius
  cardStyle: CardStyle
  shadowStyle: ShadowStyle
  contentPadding: ContentPadding
  gridGap: number
  
  // Effects
  enableAnimations: boolean
  enableHoverEffects: boolean
  enableShadows: boolean
}

export type FontFamily = 'Urbanist' | 'Inter' | 'Poppins' | 'Roboto' | 'Playfair Display' | 'Montserrat' | 'Open Sans' | 'Lato' | 'Raleway' | 'Oswald' | 'Merriweather' | 'Nunito' | 'Source Sans Pro'
export type FontSize = 'sm' | 'md' | 'lg'
export type BorderRadius = 'none' | 'small' | 'medium' | 'large' | 'full'
export type CardStyle = 'flat' | 'elevated' | 'outlined' | 'glass' | 'bordered'
export type ShadowStyle = 'none' | 'subtle' | 'medium' | 'strong'
export type ContentPadding = 'compact' | 'normal' | 'spacious'
export type GridGap = 'sm' | 'md' | 'lg'

// ============================================================================
// GRID TYPES
// ============================================================================

export interface GridPosition {
  column: string  // CSS grid-column value (e.g., "1 / 3")
  row: string     // CSS grid-row value (e.g., "1 / 2")
}

export interface GridLayoutConfig {
  blockId: string
  position: GridPosition
  mobilePosition?: GridPosition
  mobileOrder?: number
}

export interface GridConfig {
  columns: number
  rows: 'auto' | number
  gap: string
}

// ============================================================================
// BLOCK TYPES
// ============================================================================

export type BlockType = 
  | 'logo'
  | 'hero'
  | 'hours'
  | 'contact'
  | 'map'
  | 'menu'
  | 'about'
  | 'gallery'
  | 'social'
  | 'order'
  | 'reservation'
  | 'testimonials'
  | 'specials'
  | 'video'
  | 'custom'

export interface BlockSettings {
  scrollable: boolean
  padding: 'none' | 'sm' | 'md' | 'lg'
  backgroundColor?: string | null
  borderRadius?: BorderRadius | null
  shadow?: 'none' | 'sm' | 'md' | 'lg' | null
  animation?: 'none' | 'fade' | 'slide' | 'scale' | null
}

// Union type for all block content types
export type BlockContent = 
  | LogoBlockContent
  | HeroBlockContent
  | HoursBlockContent
  | ContactBlockContent
  | MapBlockContent
  | MenuBlockContent
  | AboutBlockContent
  | GalleryBlockContent
  | SocialBlockContent
  | OrderBlockContent
  | ReservationBlockContent
  | TestimonialsBlockContent
  | SpecialsBlockContent
  | VideoBlockContent
  | CustomBlockContent

// ============================================================================
// BLOCK CONTENT TYPES
// ============================================================================

export interface LogoBlockContent {
  type: 'logo'
  logoUrl?: string
  restaurantName: string
  showName: boolean
  logoSize: 'sm' | 'md' | 'lg'
  alignment: 'left' | 'center' | 'right'
}

export interface HeroBlockContent {
  type: 'hero'
  imageUrl?: string
  tagline: string
  overlayOpacity: number // 0-100
  textPosition: 'top' | 'center' | 'bottom'
  ctaText?: string
  ctaLink?: string
}

export interface HoursBlockContent {
  type: 'hours'
  title: string
  hours: DayHours[]
  showCurrentStatus: boolean
}

export interface DayHours {
  day: string
  open: string
  close: string
  isClosed: boolean
}

export interface ContactBlockContent {
  type: 'contact'
  phone?: string
  email?: string
  address?: string
  showIcons: boolean
  layout: 'vertical' | 'horizontal'
}

export interface MapBlockContent {
  type: 'map'
  latitude: number
  longitude: number
  zoom: number
  showMarker: boolean
  mapStyle: 'standard' | 'satellite' | 'dark'
  address?: string
}

export interface MenuBlockContent {
  type: 'menu'
  title: string
  showCategories: boolean
  categories: string[] // Category IDs to show
  itemsToShow: number  // 0 = all
  showPrices: boolean
  showImages: boolean
  layout: 'list' | 'grid' | 'compact'
  linkToFullMenu: boolean
}

export interface AboutBlockContent {
  type: 'about'
  title: string
  content: string // HTML/Markdown content
  imageUrl?: string
  imagePosition: 'top' | 'left' | 'right' | 'background'
}

export interface GalleryBlockContent {
  type: 'gallery'
  title: string
  images: GalleryImage[]
  layout: 'grid' | 'masonry' | 'carousel'
  columns: 2 | 3 | 4
}

export interface GalleryImage {
  id: string
  url: string
  caption?: string
}

export interface SocialBlockContent {
  type: 'social'
  facebook?: string
  instagram?: string
  tiktok?: string
  youtube?: string
  twitter?: string
  googleReview?: string
  website?: string
  iconStyle: 'filled' | 'outlined' | 'rounded'
  iconSize: 'sm' | 'md' | 'lg'
  layout: 'horizontal' | 'vertical'
}

export interface OrderBlockContent {
  type: 'order'
  title: string
  subtitle?: string
  buttonText: string
  buttonStyle: 'primary' | 'secondary' | 'outline'
  services: {
    delivery: boolean
    takeaway: boolean
    dineIn: boolean
  }
  linkType: 'internal' | 'external'
  externalUrl?: string
}

export interface ReservationBlockContent {
  type: 'reservation'
  title: string
  subtitle?: string
  buttonText: string
  buttonStyle: 'primary' | 'secondary' | 'outline'
  linkType: 'internal' | 'external' | 'phone'
  externalUrl?: string
  phoneNumber?: string
}

export interface TestimonialsBlockContent {
  type: 'testimonials'
  sectionTitle?: string
  testimonials: Testimonial[]
  showRating: boolean
  layout?: 'list' | 'cards' | 'carousel'
  autoScroll?: boolean
}

export interface Testimonial {
  name: string
  text: string
  rating?: number // 1-5
  avatar?: string
  date?: string
}

export interface SpecialsBlockContent {
  type: 'specials'
  sectionTitle?: string
  specials: SpecialItem[]
  layout?: 'featured' | 'grid' | 'list' | 'carousel'
  showBadge?: boolean
}

export interface SpecialItem {
  name: string
  description?: string
  price?: number
  originalPrice?: number
  image?: string
  badge?: string // "New", "Popular", "Limited"
  validUntil?: string
}

export interface VideoBlockContent {
  type: 'video'
  videoUrl: string // YouTube, Vimeo, or direct
  autoplay: boolean
  muted: boolean
  showControls: boolean
  posterUrl?: string
  thumbnail?: string
  aspectRatio?: '16:9' | '4:3' | '1:1' | '9:16'
  caption?: string
  captionPosition?: 'top' | 'bottom'
  controls?: boolean
  loop?: boolean
}

export interface CustomBlockContent {
  type: 'custom'
  title?: string
  content: string // HTML/Markdown
  textAlign: 'left' | 'center' | 'right'
  contentType?: 'text' | 'html' | 'markdown'
  htmlContent?: string
  backgroundColor?: string
}

// ============================================================================
// BUILDER STATE TYPES
// ============================================================================

export interface BuilderState {
  website: DineLinkWebsite | null
  blocks: DineLinkBlock[]
  selectedBlockId: string | null
  isDirty: boolean
  isLoading: boolean
  isSaving: boolean
  error: string | null
}

export interface BuilderActions {
  // Website actions
  loadWebsite: (restaurantId: string) => Promise<void>
  updateWebsite: (updates: Partial<DineLinkWebsite>) => Promise<void>
  publishWebsite: () => Promise<void>
  unpublishWebsite: () => Promise<void>
  
  // Block actions
  addBlock: (blockType: BlockType, position?: GridPosition) => Promise<DineLinkBlock>
  updateBlock: (blockId: string, updates: Partial<DineLinkBlock>) => Promise<void>
  deleteBlock: (blockId: string) => Promise<void>
  duplicateBlock: (blockId: string) => Promise<DineLinkBlock>
  reorderBlocks: (blockIds: string[]) => Promise<void>
  
  // UI actions
  selectBlock: (blockId: string | null) => void
  
  // Save actions
  saveChanges: () => Promise<void>
  discardChanges: () => void
}

// ============================================================================
// COMPONENT PROPS
// ============================================================================

export interface BentoGridProps {
  blocks: DineLinkBlock[]
  theme: ThemeConfig
  isEditing?: boolean
  selectedBlockId?: string | null
  onBlockClick?: (blockId: string) => void
  onBlockResize?: (blockId: string, newPosition: GridPosition) => void
}

export interface BentoCellProps {
  block: DineLinkBlock
  theme: ThemeConfig
  isSelected?: boolean
  isEditing?: boolean
  onClick?: () => void
  children: React.ReactNode
}

export interface BlockEditorProps {
  block: DineLinkBlock
  onSave: (content: BlockContent, settings?: Partial<BlockSettings>) => void
  onCancel: () => void
}

export interface ThemeCustomizerProps {
  theme: ThemeConfig
  onChange: (theme: Partial<ThemeConfig>) => void
}

export interface BlockRendererProps {
  block: DineLinkBlock
  theme: ThemeConfig
  restaurantData?: RestaurantData | null
  isEditing?: boolean
}

// ============================================================================
// RESTAURANT DATA (from existing system)
// ============================================================================

export interface RestaurantData {
  id: string
  name: string
  slug?: string
  phone?: string
  email?: string
  address?: string
  logo_url?: string
  cover_url?: string
  settings?: RestaurantSettings
}

export interface RestaurantSettings {
  facebook?: string
  instagram?: string
  tiktok?: string
  googleReview?: string
  openingHours?: DayHours[]
  [key: string]: unknown
}

// ============================================================================
// MENU DATA (from existing system)
// ============================================================================

export interface MenuCategory {
  id: string
  name: string
  description?: string
  sort_order: number
}

export interface MenuItem {
  id: string
  name: string
  description?: string
  price: number
  category_id: string
  is_available: boolean
}
