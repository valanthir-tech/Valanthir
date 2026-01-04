// ============================================================================
// GalleryBlock Component
// ============================================================================

import React, { useState } from 'react'
import type { GalleryBlockContent, ThemeConfig, GalleryImage } from '../../types'

interface GalleryBlockProps {
  content: GalleryBlockContent
  theme: ThemeConfig
  isEditing?: boolean
}

export default function GalleryBlock({ content, theme, isEditing }: GalleryBlockProps) {
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null)

  const columnClasses = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
  }

  const columns = columnClasses[content.columns || 3]
  const images = content.images || []

  if (images.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <h3 
          className="font-semibold text-lg mb-4"
          style={{ color: theme.textColor }}
        >
          {content.title || 'Gallery'}
        </h3>
        <div 
          className="flex-1 flex items-center justify-center rounded-lg"
          style={{ backgroundColor: theme.primaryColor + '10' }}
        >
          <div className="text-center">
            <svg 
              className="w-12 h-12 mx-auto mb-2 opacity-30" 
              fill="none" 
              stroke={theme.mutedTextColor} 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p 
              className="text-sm"
              style={{ color: theme.mutedTextColor }}
            >
              {isEditing ? 'Add images to gallery' : 'No images available'}
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Carousel layout
  if (content.layout === 'carousel') {
    return (
      <div className="flex flex-col h-full">
        <h3 
          className="font-semibold text-lg mb-4"
          style={{ color: theme.textColor }}
        >
          {content.title || 'Gallery'}
        </h3>
        <div className="flex-1 overflow-x-auto">
          <div className="flex gap-3 pb-2">
            {images.map((image) => (
              <div 
                key={image.id}
                className="flex-shrink-0 w-48 h-36 cursor-pointer"
                onClick={() => setSelectedImage(image)}
              >
                <img
                  src={image.url}
                  alt={image.caption || ''}
                  className="w-full h-full object-cover rounded-lg hover:opacity-90 transition-opacity"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Lightbox */}
        {selectedImage && (
          <ImageLightbox 
            image={selectedImage} 
            onClose={() => setSelectedImage(null)}
            theme={theme}
          />
        )}
      </div>
    )
  }

  // Grid or Masonry layout
  return (
    <div className="flex flex-col h-full">
      <h3 
        className="font-semibold text-lg mb-4"
        style={{ color: theme.textColor }}
      >
        {content.title || 'Gallery'}
      </h3>

      <div className={`grid ${columns} gap-2 flex-1`}>
        {images.map((image, index) => (
          <div 
            key={image.id}
            className={`relative cursor-pointer overflow-hidden rounded-lg ${
              content.layout === 'masonry' && index % 3 === 0 ? 'row-span-2' : ''
            }`}
            onClick={() => setSelectedImage(image)}
          >
            <img
              src={image.url}
              alt={image.caption || ''}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
            {/* Caption overlay */}
            {image.caption && (
              <div 
                className="absolute bottom-0 left-0 right-0 p-2 text-xs text-white"
                style={{ 
                  background: 'linear-gradient(transparent, rgba(0,0,0,0.7))' 
                }}
              >
                {image.caption}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {selectedImage && (
        <ImageLightbox 
          image={selectedImage} 
          onClose={() => setSelectedImage(null)}
          theme={theme}
        />
      )}
    </div>
  )
}

// ============================================================================
// Image Lightbox Component
// ============================================================================

interface ImageLightboxProps {
  image: GalleryImage
  onClose: () => void
  theme: ThemeConfig
}

function ImageLightbox({ image, onClose, theme }: ImageLightboxProps) {
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      onClick={onClose}
    >
      {/* Close button */}
      <button 
        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
        onClick={onClose}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Image */}
      <div 
        className="max-w-4xl max-h-[80vh] w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={image.url}
          alt={image.caption || ''}
          className="w-full h-full object-contain rounded-lg"
        />
        {image.caption && (
          <p className="text-white text-center mt-4">{image.caption}</p>
        )}
      </div>
    </div>
  )
}
