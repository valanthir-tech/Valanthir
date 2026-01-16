// ============================================================================
// BlockEditor Component - Edit block content in a modal/panel
// ============================================================================

import React, { useState, useCallback, useEffect } from 'react'
import type { DineLinkBlock, BlockType, ThemeConfig, BlockContent } from '../types'
import { BLOCK_TYPE_META, getDefaultBlockContent } from '../constants'
import ImageUpload from './ImageUpload'
// DISABLED: Map feature
// import { geocodeAddress } from '../utils/geocoding'
import { toast } from '../../../lib/toast'

interface BlockEditorProps {
  block: DineLinkBlock | null
  theme: ThemeConfig
  isOpen: boolean
  onClose: () => void
  onSave: (blockId: string, content: BlockContent | Record<string, unknown>) => void
  onDelete: (blockId: string) => void
}

// Generic Input Component
const Input = ({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required = false,
  helpText,
}: {
  label: string
  value: string | number
  onChange: (value: string) => void
  type?: 'text' | 'url' | 'email' | 'tel' | 'number' | 'textarea'
  placeholder?: string
  required?: boolean
  helpText?: string
}) => (
  <div className="space-y-1">
    <label className="block text-sm font-medium text-gray-700">
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    {type === 'textarea' ? (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={4}
        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
      />
    ) : (
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
      />
    )}
    {helpText && <p className="text-xs text-gray-500">{helpText}</p>}
  </div>
)

// Toggle Component
const Toggle = ({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) => (
  <div className="flex items-center justify-between">
    <span className="text-sm font-medium text-gray-700">{label}</span>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-primary-500' : 'bg-gray-200'
        }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'
          }`}
      />
    </button>
  </div>
)

// Select Component
const Select = ({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) => (
  <div className="space-y-1">
    <label className="block text-sm font-medium text-gray-700">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
)

// NOTE: ImageInput replaced by ImageUpload component (imported from './ImageUpload')
// The ImageUpload component provides Supabase storage integration

// Opening Hours Editor
const HoursEditor = ({
  hours,
  onChange,
}: {
  hours: Record<string, { open: string; close: string; closed?: boolean }>
  onChange: (hours: Record<string, { open: string; close: string; closed?: boolean }>) => void
}) => {
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  const dayLabels: Record<string, string> = {
    monday: 'Monday',
    tuesday: 'Tuesday',
    wednesday: 'Wednesday',
    thursday: 'Thursday',
    friday: 'Friday',
    saturday: 'Saturday',
    sunday: 'Sunday',
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">Opening Hours</label>
      <div className="space-y-2">
        {days.map((day) => {
          const dayHours = hours[day] || { open: '09:00', close: '22:00', closed: false }
          return (
            <div key={day} className="flex items-center gap-2">
              <span className="w-24 text-sm text-gray-600">{dayLabels[day]}</span>
              <input
                type="time"
                value={dayHours.open}
                disabled={dayHours.closed}
                onChange={(e) =>
                  onChange({
                    ...hours,
                    [day]: { ...dayHours, open: e.target.value },
                  })
                }
                className="px-2 py-1 border border-gray-200 rounded text-sm disabled:opacity-50"
              />
              <span className="text-gray-400">-</span>
              <input
                type="time"
                value={dayHours.close}
                disabled={dayHours.closed}
                onChange={(e) =>
                  onChange({
                    ...hours,
                    [day]: { ...dayHours, close: e.target.value },
                  })
                }
                className="px-2 py-1 border border-gray-200 rounded text-sm disabled:opacity-50"
              />
              <label className="flex items-center gap-1 ml-auto">
                <input
                  type="checkbox"
                  checked={dayHours.closed || false}
                  onChange={(e) =>
                    onChange({
                      ...hours,
                      [day]: { ...dayHours, closed: e.target.checked },
                    })
                  }
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-xs text-gray-500">Closed</span>
              </label>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Social Links Editor
const SocialLinksEditor = ({
  links,
  onChange,
}: {
  links: Record<string, string>
  onChange: (links: Record<string, string>) => void
}) => {
  const platforms = [
    { id: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/...' },
    { id: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/...' },
    { id: 'twitter', label: 'Twitter/X', placeholder: 'https://twitter.com/...' },
    { id: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@...' },
    { id: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/...' },
    { id: 'yelp', label: 'Yelp', placeholder: 'https://yelp.com/biz/...' },
    { id: 'tripadvisor', label: 'TripAdvisor', placeholder: 'https://tripadvisor.com/...' },
  ]

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">Social Media Links</label>
      {platforms.map((platform) => (
        <div key={platform.id} className="flex items-center gap-2">
          <span className="w-24 text-sm text-gray-600">{platform.label}</span>
          <input
            type="url"
            value={links[platform.id] || ''}
            onChange={(e) =>
              onChange({
                ...links,
                [platform.id]: e.target.value,
              })
            }
            placeholder={platform.placeholder}
            className="flex-1 px-2 py-1.5 border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      ))}
    </div>
  )
}

// Gallery Images Editor
const GalleryEditor = ({
  images,
  onChange,
}: {
  images: { url: string; alt?: string; caption?: string }[]
  onChange: (images: { url: string; alt?: string; caption?: string }[]) => void
}) => {
  const addImage = () => {
    onChange([...images, { url: '', alt: '', caption: '' }])
  }

  const updateImage = (index: number, updates: Partial<{ url: string; alt?: string; caption?: string }>) => {
    const newImages = [...images]
    newImages[index] = { ...newImages[index], ...updates }
    onChange(newImages)
  }

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">Gallery Images</label>
        <button
          type="button"
          onClick={addImage}
          className="text-sm text-primary-500 hover:text-primary-600"
        >
          + Add Image
        </button>
      </div>
      <div className="space-y-4">
        {images.map((img, i) => (
          <div key={i} className="p-3 border border-gray-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Image {i + 1}</span>
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="text-sm text-red-500 hover:text-red-600"
              >
                Remove
              </button>
            </div>
            <input
              type="url"
              value={img.url}
              onChange={(e) => updateImage(i, { url: e.target.value })}
              placeholder="Image URL"
              className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <input
              type="text"
              value={img.caption || ''}
              onChange={(e) => updateImage(i, { caption: e.target.value })}
              placeholder="Caption (optional)"
              className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        ))}
      </div>
    </div>
  )
}

// Testimonials Editor
const TestimonialsEditor = ({
  testimonials,
  onChange,
}: {
  testimonials: { name: string; text: string; rating?: number; avatar?: string; date?: string }[]
  onChange: (testimonials: { name: string; text: string; rating?: number; avatar?: string; date?: string }[]) => void
}) => {
  const addTestimonial = () => {
    onChange([...testimonials, { name: '', text: '', rating: 5 }])
  }

  const updateTestimonial = (
    index: number,
    updates: Partial<{ name: string; text: string; rating?: number; avatar?: string; date?: string }>
  ) => {
    const newItems = [...testimonials]
    newItems[index] = { ...newItems[index], ...updates }
    onChange(newItems)
  }

  const removeTestimonial = (index: number) => {
    onChange(testimonials.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">Testimonials</label>
        <button type="button" onClick={addTestimonial} className="text-sm text-primary-500 hover:text-primary-600">
          + Add Testimonial
        </button>
      </div>
      <div className="space-y-4">
        {testimonials.map((t, i) => (
          <div key={i} className="p-3 border border-gray-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Testimonial {i + 1}</span>
              <button type="button" onClick={() => removeTestimonial(i)} className="text-sm text-red-500 hover:text-red-600">
                Remove
              </button>
            </div>
            <input
              type="text"
              value={t.name}
              onChange={(e) => updateTestimonial(i, { name: e.target.value })}
              placeholder="Customer name"
              className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm"
            />
            <textarea
              value={t.text}
              onChange={(e) => updateTestimonial(i, { text: e.target.value })}
              placeholder="Review text"
              rows={2}
              className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm resize-none"
            />
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Rating:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => updateTestimonial(i, { rating: star })}
                  className="text-lg"
                >
                  {star <= (t.rating || 0) ? '⭐' : '☆'}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Specials Editor
const SpecialsEditor = ({
  specials,
  onChange,
}: {
  specials: { name: string; description?: string; price?: number; originalPrice?: number; image?: string; badge?: string }[]
  onChange: (specials: { name: string; description?: string; price?: number; originalPrice?: number; image?: string; badge?: string }[]) => void
}) => {
  const addSpecial = () => {
    onChange([...specials, { name: '', description: '', badge: 'Special' }])
  }

  const updateSpecial = (
    index: number,
    updates: Partial<{ name: string; description?: string; price?: number; originalPrice?: number; image?: string; badge?: string }>
  ) => {
    const newItems = [...specials]
    newItems[index] = { ...newItems[index], ...updates }
    onChange(newItems)
  }

  const removeSpecial = (index: number) => {
    onChange(specials.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">Special Items</label>
        <button type="button" onClick={addSpecial} className="text-sm text-primary-500 hover:text-primary-600">
          + Add Special
        </button>
      </div>
      <div className="space-y-4">
        {specials.map((s, i) => (
          <div key={i} className="p-3 border border-gray-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Special {i + 1}</span>
              <button type="button" onClick={() => removeSpecial(i)} className="text-sm text-red-500 hover:text-red-600">
                Remove
              </button>
            </div>
            <input
              type="text"
              value={s.name}
              onChange={(e) => updateSpecial(i, { name: e.target.value })}
              placeholder="Item name"
              className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm"
            />
            <input
              type="text"
              value={s.description || ''}
              onChange={(e) => updateSpecial(i, { description: e.target.value })}
              placeholder="Description"
              className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm"
            />
            <div className="flex gap-2">
              <input
                type="number"
                value={s.price || ''}
                onChange={(e) => updateSpecial(i, { price: parseFloat(e.target.value) || undefined })}
                placeholder="Price"
                className="flex-1 px-2 py-1.5 border border-gray-200 rounded text-sm"
              />
              <input
                type="number"
                value={s.originalPrice || ''}
                onChange={(e) => updateSpecial(i, { originalPrice: parseFloat(e.target.value) || undefined })}
                placeholder="Original price"
                className="flex-1 px-2 py-1.5 border border-gray-200 rounded text-sm"
              />
            </div>
            <input
              type="text"
              value={s.badge || ''}
              onChange={(e) => updateSpecial(i, { badge: e.target.value })}
              placeholder="Badge (e.g., 'Hot Deal')"
              className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm"
            />
          </div>
        ))}
      </div>
    </div>
  )
}

// Block-specific editor forms
const BlockEditorForm = ({
  blockType,
  content,
  onChange,
}: {
  blockType: BlockType
  content: BlockContent | Record<string, unknown>
  onChange: (content: BlockContent | Record<string, unknown>) => void
}) => {
  // Cast to any for easier property access since we handle defaults
  const c = content as Record<string, unknown>

  const update = (key: string, value: unknown) => {
    onChange({ ...content, [key]: value })
  }

  switch (blockType) {
    case 'logo':
      return (
        <div className="space-y-4">
          <ImageUpload label="Logo URL" value={c.logoUrl as string || ''} onChange={(v) => update('logoUrl', v)} aspectRatio="1/1" helpText="Square logo works best" />
          <Input label="Alt Text" value={c.altText as string || ''} onChange={(v) => update('altText', v)} placeholder="Restaurant logo" />
          <Select
            label="Size"
            value={c.size as string || 'medium'}
            options={[
              { value: 'small', label: 'Small' },
              { value: 'medium', label: 'Medium' },
              { value: 'large', label: 'Large' },
            ]}
            onChange={(v) => update('size', v)}
          />
          <Select
            label="Alignment"
            value={c.alignment as string || 'center'}
            options={[
              { value: 'left', label: 'Left' },
              { value: 'center', label: 'Center' },
              { value: 'right', label: 'Right' },
            ]}
            onChange={(v) => update('alignment', v)}
          />
        </div>
      )

    case 'hero':
      return (
        <div className="space-y-4">
          <Input label="Title" value={c.title as string || ''} onChange={(v) => update('title', v)} placeholder="Welcome to our restaurant" />
          <Input label="Subtitle" value={c.subtitle as string || ''} onChange={(v) => update('subtitle', v)} type="textarea" />
          <ImageUpload label="Background Image" value={c.backgroundImage as string || ''} onChange={(v) => update('backgroundImage', v)} aspectRatio="16/9" helpText="Wide banner image" />
          <Input label="CTA Text" value={c.ctaText as string || ''} onChange={(v) => update('ctaText', v)} placeholder="View Menu" />
          <Input label="CTA Link" value={c.ctaLink as string || ''} onChange={(v) => update('ctaLink', v)} type="url" />
          <Select
            label="Overlay"
            value={c.overlay as string || 'dark'}
            options={[
              { value: 'none', label: 'None' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
              { value: 'gradient', label: 'Gradient' },
            ]}
            onChange={(v) => update('overlay', v)}
          />
        </div>
      )

    case 'hours':
      return (
        <div className="space-y-4">
          <Input label="Title" value={c.title as string || 'Opening Hours'} onChange={(v) => update('title', v)} />
          <HoursEditor
            hours={c.hours as Record<string, { open: string; close: string; closed?: boolean }> || {}}
            onChange={(v) => update('hours', v)}
          />
          <Toggle label="Show Live Status" checked={c.showLiveStatus as boolean || false} onChange={(v) => update('showLiveStatus', v)} />
          <Input label="Timezone" value={c.timezone as string || ''} onChange={(v) => update('timezone', v)} placeholder="America/New_York" />
        </div>
      )

    case 'contact':
      return (
        <div className="space-y-4">
          <Input label="Title" value={c.title as string || 'Contact Us'} onChange={(v) => update('title', v)} />
          <Input label="Phone" value={c.phone as string || ''} onChange={(v) => update('phone', v)} type="tel" />
          <Input label="Email" value={c.email as string || ''} onChange={(v) => update('email', v)} type="email" />
          <Input label="Address" value={c.address as string || ''} onChange={(v) => update('address', v)} type="textarea" />
          <Toggle label="Show Icons" checked={c.showIcons as boolean !== false} onChange={(v) => update('showIcons', v)} />
        </div>
      )

    // DISABLED: Map block - re-enable when Google Maps API is configured
    // case 'map':
    //   return (
    //     <div className="space-y-4">
    //       <Input label="Address" value={c.address as string || ''} onChange={(v) => update('address', v)} type="textarea" helpText="Full address for map display" />
    //       
    //       <div className="flex gap-4">
    //         <Input label="Latitude" value={c.latitude as number || ''} onChange={(v) => update('latitude', parseFloat(v) || 0)} type="number" />
    //         <Input label="Longitude" value={c.longitude as number || ''} onChange={(v) => update('longitude', parseFloat(v) || 0)} type="number" />
    //       </div>
    //       
    //       {c.address ? (
    //         <button
    //           onClick={async () => {
    //             try {
    //               const result = await geocodeAddress(c.address as string)
    //               if (result) {
    //                 update('latitude', result.latitude)
    //                 update('longitude', result.longitude)
    //                 toast.success('Coordinates found!')
    //               }
    //             } catch (error) {
    //               toast.error('Failed to find coordinates for this address')
    //               console.error('Geocoding error:', error)
    //             }
    //           }}
    //           className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
    //         >
    //           📍 Find Coordinates from Address
    //         </button>
    //       ) : null}
    //       
    //       <Select
    //         label="Map Provider"
    //         value={c.mapProvider as string || 'openstreetmap'}
    //         options={[
    //           { value: 'openstreetmap', label: 'OpenStreetMap' },
    //           { value: 'google', label: 'Google Maps' },
    //         ]}
    //         onChange={(v) => update('mapProvider', v)}
    //       />
    //       <Input label="Zoom Level" value={c.zoom as number || 15} onChange={(v) => update('zoom', parseInt(v) || 15)} type="number" />
    //     </div>
    //   )

    case 'menu':
      return (
        <div className="space-y-4">
          <Input label="Title" value={c.title as string || 'Our Menu'} onChange={(v) => update('title', v)} />
          <Select
            label="Display Mode"
            value={c.displayMode as string || 'preview'}
            options={[
              { value: 'preview', label: 'Preview (Featured Items)' },
              { value: 'full', label: 'Full Menu' },
              { value: 'categories', label: 'Categories Only' },
            ]}
            onChange={(v) => update('displayMode', v)}
          />
          <Input label="Max Items" value={c.maxItems as number || 6} onChange={(v) => update('maxItems', parseInt(v) || 6)} type="number" helpText="For preview mode" />
          <Toggle label="Show Prices" checked={c.showPrices as boolean !== false} onChange={(v) => update('showPrices', v)} />
          <Toggle label="Show Images" checked={c.showImages as boolean !== false} onChange={(v) => update('showImages', v)} />
          <Toggle label="Show Descriptions" checked={c.showDescriptions as boolean !== false} onChange={(v) => update('showDescriptions', v)} />
        </div>
      )

    case 'about':
      return (
        <div className="space-y-4">
          <Input label="Title" value={c.title as string || 'About Us'} onChange={(v) => update('title', v)} />
          <Input label="Content" value={c.content as string || ''} onChange={(v) => update('content', v)} type="textarea" />
          <ImageUpload label="Image" value={c.image as string || ''} onChange={(v) => update('image', v)} aspectRatio="4/3" />
          <Select
            label="Image Position"
            value={c.imagePosition as string || 'right'}
            options={[
              { value: 'left', label: 'Left' },
              { value: 'right', label: 'Right' },
              { value: 'top', label: 'Top' },
              { value: 'bottom', label: 'Bottom' },
              { value: 'background', label: 'Background' },
            ]}
            onChange={(v) => update('imagePosition', v)}
          />
        </div>
      )

    case 'gallery':
      return (
        <div className="space-y-4">
          <GalleryEditor
            images={c.images as { url: string; alt?: string; caption?: string }[] || []}
            onChange={(v) => update('images', v)}
          />
          <Select
            label="Layout"
            value={c.layout as string || 'grid'}
            options={[
              { value: 'grid', label: 'Grid' },
              { value: 'masonry', label: 'Masonry' },
              { value: 'carousel', label: 'Carousel' },
            ]}
            onChange={(v) => update('layout', v)}
          />
          <Input label="Columns" value={c.columns as number || 3} onChange={(v) => update('columns', parseInt(v) || 3)} type="number" />
          <Toggle label="Enable Lightbox" checked={c.lightbox as boolean !== false} onChange={(v) => update('lightbox', v)} />
        </div>
      )

    case 'social':
      return (
        <div className="space-y-4">
          <Input label="Title" value={c.title as string || ''} onChange={(v) => update('title', v)} placeholder="Follow Us" />
          <SocialLinksEditor
            links={c.links as Record<string, string> || {}}
            onChange={(v) => update('links', v)}
          />
          <Select
            label="Display Style"
            value={c.style as string || 'icons'}
            options={[
              { value: 'icons', label: 'Icons Only' },
              { value: 'buttons', label: 'Buttons' },
              { value: 'text', label: 'Text Links' },
              { value: 'colored', label: 'Colored Icons' },
            ]}
            onChange={(v) => update('style', v)}
          />
        </div>
      )

    case 'order':
      return (
        <div className="space-y-4">
          <Input label="Title" value={c.title as string || 'Order Now'} onChange={(v) => update('title', v)} />
          <Input label="Subtitle" value={c.subtitle as string || ''} onChange={(v) => update('subtitle', v)} />
          <Input label="Button Text" value={c.buttonText as string || 'Order Online'} onChange={(v) => update('buttonText', v)} />
          <Select
            label="Link Type"
            value={c.linkType as string || 'internal'}
            options={[
              { value: 'internal', label: 'Internal (DineDex)' },
              { value: 'external', label: 'External URL' },
            ]}
            onChange={(v) => update('linkType', v)}
          />
          {c.linkType === 'external' && (
            <Input label="External URL" value={c.externalUrl as string || ''} onChange={(v) => update('externalUrl', v)} type="url" />
          )}
        </div>
      )

    case 'reservation':
      return (
        <div className="space-y-4">
          <Input label="Title" value={c.title as string || 'Book a Table'} onChange={(v) => update('title', v)} />
          <Input label="Subtitle" value={c.subtitle as string || ''} onChange={(v) => update('subtitle', v)} />
          <Input label="Button Text" value={c.buttonText as string || 'Make Reservation'} onChange={(v) => update('buttonText', v)} />
          <Select
            label="Link Type"
            value={c.linkType as string || 'internal'}
            options={[
              { value: 'internal', label: 'Internal (DineDex)' },
              { value: 'phone', label: 'Phone Call' },
              { value: 'external', label: 'External URL' },
            ]}
            onChange={(v) => update('linkType', v)}
          />
          {c.linkType === 'phone' && (
            <Input label="Phone Number" value={c.phoneNumber as string || ''} onChange={(v) => update('phoneNumber', v)} type="tel" />
          )}
          {c.linkType === 'external' && (
            <Input label="External URL" value={c.externalUrl as string || ''} onChange={(v) => update('externalUrl', v)} type="url" />
          )}
        </div>
      )

    case 'testimonials':
      return (
        <div className="space-y-4">
          <Input label="Section Title" value={c.sectionTitle as string || 'What Our Guests Say'} onChange={(v) => update('sectionTitle', v)} />
          <TestimonialsEditor
            testimonials={c.testimonials as { name: string; text: string; rating?: number }[] || []}
            onChange={(v) => update('testimonials', v)}
          />
          <Select
            label="Layout"
            value={c.layout as string || 'cards'}
            options={[
              { value: 'list', label: 'List' },
              { value: 'cards', label: 'Cards' },
              { value: 'carousel', label: 'Carousel' },
            ]}
            onChange={(v) => update('layout', v)}
          />
          <Toggle label="Show Ratings" checked={c.showRating as boolean !== false} onChange={(v) => update('showRating', v)} />
        </div>
      )

    case 'specials':
      return (
        <div className="space-y-4">
          <Input label="Section Title" value={c.sectionTitle as string || "Today's Specials"} onChange={(v) => update('sectionTitle', v)} />
          <SpecialsEditor
            specials={c.specials as { name: string; description?: string; price?: number; originalPrice?: number; badge?: string }[] || []}
            onChange={(v) => update('specials', v)}
          />
          <Select
            label="Layout"
            value={c.layout as string || 'grid'}
            options={[
              { value: 'featured', label: 'Featured (Single)' },
              { value: 'grid', label: 'Grid' },
              { value: 'list', label: 'List' },
              { value: 'carousel', label: 'Carousel' },
            ]}
            onChange={(v) => update('layout', v)}
          />
          <Toggle label="Show Badge" checked={c.showBadge as boolean !== false} onChange={(v) => update('showBadge', v)} />
        </div>
      )

    case 'video':
      return (
        <div className="space-y-4">
          <Input
            label="Video URL"
            value={c.videoUrl as string || ''}
            onChange={(v) => update('videoUrl', v)}
            type="url"
            placeholder="https://youtube.com/watch?v=..."
            helpText="Supports YouTube, Vimeo, or direct video files"
          />
          <ImageUpload label="Thumbnail" value={c.thumbnail as string || ''} onChange={(v) => update('thumbnail', v)} aspectRatio="16/9" />
          <Input label="Caption" value={c.caption as string || ''} onChange={(v) => update('caption', v)} />
          <Select
            label="Aspect Ratio"
            value={c.aspectRatio as string || '16:9'}
            options={[
              { value: '16:9', label: '16:9 (Widescreen)' },
              { value: '4:3', label: '4:3 (Standard)' },
              { value: '1:1', label: '1:1 (Square)' },
              { value: '9:16', label: '9:16 (Vertical)' },
            ]}
            onChange={(v) => update('aspectRatio', v)}
          />
          <Toggle label="Autoplay" checked={c.autoplay as boolean || false} onChange={(v) => update('autoplay', v)} />
          <Toggle label="Show Controls" checked={c.controls as boolean !== false} onChange={(v) => update('controls', v)} />
          <Toggle label="Loop" checked={c.loop as boolean || false} onChange={(v) => update('loop', v)} />
          <Toggle label="Muted" checked={c.muted as boolean || false} onChange={(v) => update('muted', v)} />
        </div>
      )

    case 'custom':
      return (
        <div className="space-y-4">
          <Input label="Title" value={c.title as string || ''} onChange={(v) => update('title', v)} />
          <Select
            label="Content Type"
            value={c.contentType as string || 'text'}
            options={[
              { value: 'text', label: 'Rich Text' },
              { value: 'html', label: 'Custom HTML' },
            ]}
            onChange={(v) => update('contentType', v)}
          />
          {c.contentType === 'html' ? (
            <Input
              label="HTML Content"
              value={c.htmlContent as string || ''}
              onChange={(v) => update('htmlContent', v)}
              type="textarea"
              helpText="Supports custom HTML (scripts are removed for security)"
            />
          ) : (
            <Input
              label="Content"
              value={c.content as string || ''}
              onChange={(v) => update('content', v)}
              type="textarea"
              helpText="Supports markdown-like formatting (## for headings, - for lists)"
            />
          )}
          <Select
            label="Text Alignment"
            value={c.textAlign as string || 'left'}
            options={[
              { value: 'left', label: 'Left' },
              { value: 'center', label: 'Center' },
              { value: 'right', label: 'Right' },
            ]}
            onChange={(v) => update('textAlign', v)}
          />
        </div>
      )

    default:
      return <p className="text-gray-500">No editor available for this block type.</p>
  }
}

export default function BlockEditor({
  block,
  theme,
  isOpen,
  onClose,
  onSave,
  onDelete,
}: BlockEditorProps) {
  const [editedContent, setEditedContent] = useState<BlockContent | Record<string, unknown>>({})
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  // Reset content when block changes
  useEffect(() => {
    if (block) {
      setEditedContent(block.content || getDefaultBlockContent(block.block_type))
    }
  }, [block])

  const handleSave = useCallback(() => {
    if (block) {
      onSave(block.id, editedContent)
      onClose()
    }
  }, [block, editedContent, onSave, onClose])

  const handleDelete = useCallback(() => {
    if (block) {
      onDelete(block.id)
      onClose()
    }
  }, [block, onDelete, onClose])

  if (!isOpen || !block) return null

  const blockMeta = BLOCK_TYPE_META[block.block_type]

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />

      {/* Panel */}
      <div className="fixed inset-y-0 right-0 w-96 max-w-full bg-white shadow-xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="flex items-center gap-2">
            <span className="text-xl">{blockMeta?.icon || '📦'}</span>
            <h2 className="font-semibold text-gray-900">{blockMeta?.label || 'Edit Block'}</h2>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          <BlockEditorForm
            blockType={block.block_type}
            content={editedContent}
            onChange={setEditedContent}
          />
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 space-y-2">
          {showDeleteConfirm ? (
            <div className="space-y-2">
              <p className="text-sm text-center text-gray-600">Delete this block?</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <>
              <button
                onClick={handleSave}
                className="w-full px-4 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
              >
                Save Changes
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                Delete Block
              </button>
            </>
          )}
        </div>
      </div>
    </>
  )
}
