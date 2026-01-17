/**
 * DineLink Page
 * 
 * This page provides the website builder feature for restaurants.
 * It renders the DineLinkBuilder component which allows restaurant owners
 * to create and customize their public-facing restaurant website.
 */

import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { DineLinkBuilder } from '@/features/dine-link-builder'
import PageHeader from '@/components/ui/PageHeader'

/**
 * DineLink - Restaurant Website Builder Page
 * 
 * Displays the DineLinkBuilder component for the currently selected restaurant.
 * Shows an error state if no restaurant is selected.
 */
const DineLink = () => {
  const { currentRestaurant } = useSupabaseAuth()

  // If no restaurant is selected, show error state
  if (!currentRestaurant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PageHeader 
          title="DineLink" 
          subtitle="Create your restaurant's online presence"
        />
        <div className="flex items-center justify-center p-4 pt-8">
          <div className="text-center max-w-sm mx-auto">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 sm:w-10 sm:h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">No Restaurant Selected</h2>
            <p className="text-sm sm:text-base text-gray-600">Please select a restaurant to manage your website builder.</p>
          </div>
        </div>
      </div>
    )
  }

  // Render the DineLink Website Builder
  return <DineLinkBuilder restaurantId={currentRestaurant.id} />
}

export default DineLink
