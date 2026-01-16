// ============================================================================
// BlockRenderer - Renders the appropriate block based on type
// ============================================================================

import React from 'react'
import type {
  DineLinkBlock,
  ThemeConfig,
  LogoBlockContent,
  HeroBlockContent,
  HoursBlockContent,
  ContactBlockContent,
  // MapBlockContent, // DISABLED: Map feature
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
} from '../../types'
import {
  LogoBlock,
  HeroBlock,
  HoursBlock,
  ContactBlock,
  // MapBlock, // DISABLED: Map feature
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
} from './index'

interface BlockRendererProps {
  block: DineLinkBlock
  theme: ThemeConfig
  isEditing?: boolean
  restaurantSlug?: string
  menuItems?: any[]
  categories?: any[]
}

export default function BlockRenderer({
  block,
  theme,
  isEditing = false,
  restaurantSlug,
  menuItems = [],
  categories = [],
}: BlockRendererProps) {
  const content = block.content

  switch (block.block_type) {
    case 'logo':
      return (
        <LogoBlock
          content={content as LogoBlockContent}
          theme={theme}
          isEditing={isEditing}
        />
      )

    case 'hero':
      return (
        <HeroBlock
          content={content as HeroBlockContent}
          theme={theme}
          isEditing={isEditing}
        />
      )

    case 'hours':
      return (
        <HoursBlock
          content={content as HoursBlockContent}
          theme={theme}
          isEditing={isEditing}
        />
      )

    case 'contact':
      return (
        <ContactBlock
          content={content as ContactBlockContent}
          theme={theme}
          isEditing={isEditing}
        />
      )

    // DISABLED: Map block - re-enable when Google Maps API is configured
    // case 'map':
    //   return (
    //     <MapBlock
    //       content={content as MapBlockContent}
    //       theme={theme}
    //       isEditing={isEditing}
    //     />
    //   )

    case 'menu':
      return (
        <MenuBlock
          content={content as MenuBlockContent}
          theme={theme}
          menuItems={menuItems}
          menuCategories={categories}
          restaurantSlug={restaurantSlug}
          isEditing={isEditing}
        />
      )

    case 'about':
      return (
        <AboutBlock
          content={content as AboutBlockContent}
          theme={theme}
          isEditing={isEditing}
        />
      )

    case 'gallery':
      return (
        <GalleryBlock
          content={content as GalleryBlockContent}
          theme={theme}
          isEditing={isEditing}
        />
      )

    case 'social':
      return (
        <SocialBlock
          content={content as SocialBlockContent}
          theme={theme}
          isEditing={isEditing}
        />
      )

    case 'order':
      return (
        <OrderBlock
          content={content as OrderBlockContent}
          theme={theme}
          restaurantSlug={restaurantSlug}
          isEditing={isEditing}
        />
      )

    case 'reservation':
      return (
        <ReservationBlock
          content={content as ReservationBlockContent}
          theme={theme}
          restaurantSlug={restaurantSlug}
          isEditing={isEditing}
        />
      )

    case 'testimonials':
      return (
        <TestimonialsBlock
          content={content as TestimonialsBlockContent}
          theme={theme}
          isEditing={isEditing}
        />
      )

    case 'specials':
      return (
        <SpecialsBlock
          content={content as SpecialsBlockContent}
          theme={theme}
          isEditing={isEditing}
        />
      )

    case 'video':
      return (
        <VideoBlock
          content={content as VideoBlockContent}
          theme={theme}
          isEditing={isEditing}
        />
      )

    case 'custom':
      return (
        <CustomBlock
          content={content as CustomBlockContent}
          theme={theme}
          isEditing={isEditing}
        />
      )

    default:
      return (
        <div className="flex items-center justify-center h-full p-4 text-center">
          <p style={{ color: theme.mutedTextColor }}>
            Unknown block type: {block.block_type}
          </p>
        </div>
      )
  }
}
