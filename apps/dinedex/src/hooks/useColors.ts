/**
 * useColors Hook
 * 
 * React hook for accessing the color system in components
 * Provides type-safe access to color classes
 * 
 * @example
 *   const colors = useColors()
 *   <div className={colors.badge.role}>Role</div>
 *   <button className={colors.button.primary}>Click</button>
 */

import { useMemo } from 'react'
import { colors, buildColor, type ColorType, type ColorUsage } from '@/lib/colors'

// Build color accepts only these variants
type BuildColorVariant = 'base' | 'light' | 'lighter' | 'dark' | 'darker'

/**
 * Hook that returns the color system
 * Can be extended in the future to support theme switching, etc.
 */
export function useColors() {
  return useMemo(() => ({
    // Direct access to pre-built color classes
    ...colors,
    
    // Helper function for building custom colors
    build: (type: ColorUsage, colorKey: ColorType, variant: BuildColorVariant = 'base') => 
      buildColor(type, colorKey, variant),
  }), [])
}

export default useColors

