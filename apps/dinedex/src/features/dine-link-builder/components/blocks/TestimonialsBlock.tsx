// ============================================================================
// TestimonialsBlock Component
// ============================================================================

import React, { useState, useEffect } from 'react'
import type { TestimonialsBlockContent, ThemeConfig } from '../../types'

interface TestimonialsBlockProps {
  content: TestimonialsBlockContent
  theme: ThemeConfig
  isEditing?: boolean
}

// Star Rating Component
const StarRating = ({ rating, color }: { rating: number; color: string }) => {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className="w-5 h-5"
          fill={star <= rating ? color : 'none'}
          stroke={color}
          strokeWidth={star <= rating ? 0 : 1.5}
          viewBox="0 0 24 24"
        >
          <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
      ))}
    </div>
  )
}

// Quote Icon
const QuoteIcon = ({ className = "w-8 h-8", color }: { className?: string; color: string }) => (
  <svg className={className} fill={color} viewBox="0 0 24 24" opacity={0.3}>
    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10H14.017zM0 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151C7.546 6.068 5.983 8.789 5.983 11h4v10H0z" />
  </svg>
)

// Layout Components
const ListLayout = ({ 
  testimonials, 
  theme,
  showRating 
}: { 
  testimonials: TestimonialsBlockContent['testimonials']
  theme: ThemeConfig
  showRating: boolean
}) => (
  <div className="space-y-4">
    {testimonials.map((testimonial, index) => (
      <div 
        key={index}
        className="p-4 rounded-lg"
        style={{ backgroundColor: theme.backgroundColor + '80' }}
      >
        <div className="flex items-start gap-3">
          {testimonial.avatar ? (
            <img 
              src={testimonial.avatar} 
              alt={testimonial.name}
              className="w-10 h-10 rounded-full object-cover flex-shrink-0"
            />
          ) : (
            <div 
              className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold"
              style={{ backgroundColor: theme.primaryColor }}
            >
              {testimonial.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4 
                className="font-semibold truncate"
                style={{ color: theme.textColor }}
              >
                {testimonial.name}
              </h4>
              {showRating && testimonial.rating && (
                <StarRating rating={testimonial.rating} color={theme.secondaryColor} />
              )}
            </div>
            <p 
              className="text-sm mt-1"
              style={{ color: theme.mutedTextColor }}
            >
              "{testimonial.text}"
            </p>
            {testimonial.date && (
              <p 
                className="text-xs mt-2"
                style={{ color: theme.mutedTextColor + '80' }}
              >
                {testimonial.date}
              </p>
            )}
          </div>
        </div>
      </div>
    ))}
  </div>
)

const CardsLayout = ({ 
  testimonials, 
  theme,
  showRating 
}: { 
  testimonials: TestimonialsBlockContent['testimonials']
  theme: ThemeConfig
  showRating: boolean
}) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    {testimonials.map((testimonial, index) => (
      <div 
        key={index}
        className="p-4 rounded-lg relative"
        style={{ 
          backgroundColor: theme.cardColor,
          boxShadow: `0 2px 8px ${theme.shadowColor}20`
        }}
      >
        <QuoteIcon className="w-6 h-6 absolute top-3 right-3" color={theme.primaryColor} />
        
        <p 
          className="text-sm mb-4"
          style={{ color: theme.textColor }}
        >
          "{testimonial.text}"
        </p>
        
        <div className="flex items-center gap-3 mt-4 pt-3 border-t" style={{ borderColor: theme.borderColor }}>
          {testimonial.avatar ? (
            <img 
              src={testimonial.avatar} 
              alt={testimonial.name}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
              style={{ backgroundColor: theme.primaryColor }}
            >
              {testimonial.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1">
            <h4 
              className="font-semibold text-sm"
              style={{ color: theme.textColor }}
            >
              {testimonial.name}
            </h4>
            {showRating && testimonial.rating && (
              <StarRating rating={testimonial.rating} color={theme.secondaryColor} />
            )}
          </div>
        </div>
      </div>
    ))}
  </div>
)

const CarouselLayout = ({ 
  testimonials, 
  theme,
  showRating 
}: { 
  testimonials: TestimonialsBlockContent['testimonials']
  theme: ThemeConfig
  showRating: boolean
}) => {
  const [activeIndex, setActiveIndex] = useState(0)
  
  // Auto-rotate testimonials
  useEffect(() => {
    if (testimonials.length <= 1) return
    
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length)
    }, 5000)
    
    return () => clearInterval(interval)
  }, [testimonials.length])

  const testimonial = testimonials[activeIndex]
  if (!testimonial) return null

  return (
    <div className="flex flex-col items-center text-center h-full justify-center">
      <QuoteIcon className="w-10 h-10 mb-4" color={theme.primaryColor} />
      
      <p 
        className="text-lg mb-6 max-w-lg"
        style={{ color: theme.textColor }}
      >
        "{testimonial.text}"
      </p>
      
      <div className="flex items-center gap-3 mb-4">
        {testimonial.avatar ? (
          <img 
            src={testimonial.avatar} 
            alt={testimonial.name}
            className="w-12 h-12 rounded-full object-cover"
          />
        ) : (
          <div 
            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
            style={{ backgroundColor: theme.primaryColor }}
          >
            {testimonial.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="text-left">
          <h4 
            className="font-semibold"
            style={{ color: theme.textColor }}
          >
            {testimonial.name}
          </h4>
          {showRating && testimonial.rating && (
            <StarRating rating={testimonial.rating} color={theme.secondaryColor} />
          )}
        </div>
      </div>
      
      {/* Dots Indicator */}
      {testimonials.length > 1 && (
        <div className="flex gap-2 mt-2">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className="w-2 h-2 rounded-full transition-all"
              style={{ 
                backgroundColor: index === activeIndex ? theme.primaryColor : theme.mutedTextColor + '40'
              }}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function TestimonialsBlock({ 
  content, 
  theme, 
  isEditing 
}: TestimonialsBlockProps) {
  const layout = content.layout || 'cards'
  const showRating = content.showRating !== false

  // Filter out empty testimonials
  const validTestimonials = content.testimonials.filter(t => t.name && t.text)

  if (validTestimonials.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-4">
        <QuoteIcon className="w-12 h-12 mb-4" color={theme.mutedTextColor} />
        <p style={{ color: theme.mutedTextColor }}>
          No testimonials added yet
        </p>
      </div>
    )
  }

  return (
    <div className="h-full p-4 overflow-auto">
      {/* Section Title */}
      {content.sectionTitle && (
        <h3 
          className="font-bold text-xl mb-4 text-center"
          style={{ color: theme.textColor }}
        >
          {content.sectionTitle}
        </h3>
      )}

      {/* Render based on layout */}
      {layout === 'list' && (
        <ListLayout 
          testimonials={validTestimonials} 
          theme={theme} 
          showRating={showRating} 
        />
      )}
      {layout === 'cards' && (
        <CardsLayout 
          testimonials={validTestimonials} 
          theme={theme} 
          showRating={showRating} 
        />
      )}
      {layout === 'carousel' && (
        <CarouselLayout 
          testimonials={validTestimonials} 
          theme={theme} 
          showRating={showRating} 
        />
      )}
    </div>
  )
}
