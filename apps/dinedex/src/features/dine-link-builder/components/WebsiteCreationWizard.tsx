// ============================================================================
// Website Creation Wizard - First-time setup flow
// ============================================================================

import React, { useState, useEffect } from 'react'
import type { DineLinkWebsite } from '../types'

interface WebsiteCreationWizardProps {
  restaurantId: string
  restaurantName?: string
  restaurantSlug?: string
  restaurantLogo?: string
  onComplete: (slug: string) => Promise<void>
  onCancel?: () => void
}

const SparklesIcon = () => (
  <svg className="w-16 h-16 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
)

const CheckIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
)

export default function WebsiteCreationWizard({
  restaurantId,
  restaurantName = 'My Restaurant',
  restaurantSlug = '',
  restaurantLogo,
  onComplete,
  onCancel,
}: WebsiteCreationWizardProps) {
  const [step, setStep] = useState<'welcome' | 'slug' | 'creating'>('welcome')
  const [slug, setSlug] = useState(restaurantSlug || '')
  const [slugError, setSlugError] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  // Auto-generate slug from restaurant name
  useEffect(() => {
    if (!slug && restaurantName) {
      const generated = restaurantName
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim()
      setSlug(generated)
    }
  }, [restaurantName])

  const validateSlug = (value: string): boolean => {
    if (!value) {
      setSlugError('Please enter a URL slug')
      return false
    }
    if (value.length < 3) {
      setSlugError('Slug must be at least 3 characters')
      return false
    }
    if (!/^[a-z0-9-]+$/.test(value)) {
      setSlugError('Slug can only contain lowercase letters, numbers, and hyphens')
      return false
    }
    setSlugError('')
    return true
  }

  const handleSlugChange = (value: string) => {
    const cleaned = value.toLowerCase().replace(/[^a-z0-9-]/g, '')
    setSlug(cleaned)
    if (slugError) {
      validateSlug(cleaned)
    }
  }

  const handleCreate = async () => {
    if (!validateSlug(slug)) return

    setIsCreating(true)
    setStep('creating')

    try {
      await onComplete(slug)
    } catch (error) {
      console.error('Error creating website:', error)
      setSlugError('Failed to create website. Please try again.')
      setStep('slug')
      setIsCreating(false)
    }
  }

  if (step === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-orange-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
            {/* Icon */}
            <div className="flex justify-center mb-6">
              <SparklesIcon />
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-4">
              Create Your Restaurant Website
            </h1>
            <p className="text-lg text-gray-600 text-center mb-8">
              Build a beautiful, mobile-friendly website for <strong>{restaurantName}</strong> in minutes
            </p>

            {/* Features */}
            <div className="grid md:grid-cols-2 gap-4 mb-8">
              {[
                'Drag-and-drop customization',
                'Menu integration',
                'Online ordering & reservations',
                'Mobile responsive design',
                'SEO optimized',
                'Social media links',
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-primary-50">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center">
                    <CheckIcon />
                  </div>
                  <span className="text-gray-700">{feature}</span>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setStep('slug')}
                className="flex-1 px-6 py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors shadow-lg shadow-primary-500/30"
              >
                Get Started
              </button>
              {onCancel && (
                <button
                  onClick={onCancel}
                  className="px-6 py-3 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Maybe Later
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (step === 'slug') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-orange-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            {/* Back button */}
            <button
              onClick={() => setStep('welcome')}
              className="text-gray-500 hover:text-gray-700 mb-4 flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>

            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Choose Your Website URL
            </h2>
            <p className="text-gray-600 mb-6">
              This will be your public website address
            </p>

            {/* Preview */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-500 mb-2">Your website will be at:</p>
              <div className="flex items-center gap-2 text-primary-600 font-mono text-lg">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
                <span className="break-all">
                  {window.location.origin}/r/<strong>{slug || 'your-restaurant'}</strong>
                </span>
              </div>
            </div>

            {/* Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                URL Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                onBlur={() => validateSlug(slug)}
                placeholder="my-restaurant"
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${slugError
                    ? 'border-red-300 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-primary-500'
                  }`}
              />
              {slugError && (
                <p className="mt-2 text-sm text-red-600">{slugError}</p>
              )}
              <p className="mt-2 text-xs text-gray-500">
                Only lowercase letters, numbers, and hyphens allowed
              </p>
            </div>

            {/* Actions */}
            <button
              onClick={handleCreate}
              disabled={!slug || !!slugError}
              className="w-full px-6 py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-500/30"
            >
              Create Website
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Creating state
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-orange-50 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Creating Your Website</h2>
        <p className="text-gray-600">Setting up starter blocks...</p>
      </div>
    </div>
  )
}
