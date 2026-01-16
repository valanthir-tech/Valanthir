// ============================================================================
// BentoGrid Component - Main Grid Container
// ============================================================================

import React, { useMemo } from 'react'
import type { DineLinkBlock, ThemeConfig, GridPosition } from '../types'
import { GRID_GAP_MAP, BORDER_RADIUS_MAP } from '../constants'
import { generateThemeCSSVariables, loadThemeFonts } from '../utils/themeHelpers'
import { sortBlocksForMobile } from '../utils/gridHelpers'
import BentoCell from './BentoCell'

// ============================================================================
// TYPES
// ============================================================================

interface BentoGridProps {
  blocks: DineLinkBlock[]
  theme: ThemeConfig
  isEditing?: boolean
  selectedBlockId?: string | null
  onBlockClick?: (blockId: string) => void
  onBlockResize?: (blockId: string, newPosition: GridPosition) => void
  renderBlock: (block: DineLinkBlock) => React.ReactNode
  className?: string
  /** Preview mode for the builder - affects grid columns independent of viewport */
  previewMode?: 'desktop' | 'tablet' | 'mobile'
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function BentoGrid({
  blocks,
  theme,
  isEditing = false,
  selectedBlockId = null,
  onBlockClick,
  onBlockResize,
  renderBlock,
  className = '',
  previewMode,
}: BentoGridProps) {
  // Load fonts on mount
  React.useEffect(() => {
    loadThemeFonts(theme)
  }, [theme])

  // Generate CSS variables from theme
  const themeVariables = useMemo(() => generateThemeCSSVariables(theme), [theme])

  // Sort blocks for mobile
  const sortedBlocks = useMemo(() => sortBlocksForMobile(blocks), [blocks])

  // Grid gap based on theme
  const gridGap = GRID_GAP_MAP[theme.gridGap] || GRID_GAP_MAP.md

  // Container styles
  const containerStyle: React.CSSProperties = {
    ...themeVariables as unknown as React.CSSProperties,
    backgroundColor: theme.backgroundColor,
    fontFamily: `'${theme.bodyFont}', sans-serif`,
    color: theme.textColor,
  }

  // Grid styles - NOTE: gridTemplateColumns is handled in CSS for responsiveness
  const gridStyle: React.CSSProperties = {
    display: 'grid',
    // gridTemplateColumns is set in CSS to allow media query overrides
    gridAutoRows: 'minmax(150px, auto)',
    minHeight: '100vh',
    width: '100%',
    // Use calc to leave small margin on sides but fill most of the page
    maxWidth: 'min(100% - 1rem, 1800px)',
    margin: '0 auto',
    // Gap is set via CSS custom property so media queries can override
  }

  // Class for preview mode (used to force responsive layout in builder preview)
  const previewModeClass = previewMode ? `bento-grid--${previewMode}` : ''

  return (
    <div
      className={`dine-link-grid-container ${className}`}
      style={containerStyle}
    >
      {/* Responsive Grid */}
      <div
        className={`bento-grid ${previewModeClass}`}
        style={{
          ...gridStyle,
          // Use CSS custom property for gap that can be overridden
          '--grid-gap': gridGap,
        } as React.CSSProperties}
      >
        {sortedBlocks.map((block) => (
          <BentoCell
            key={block.id}
            block={block}
            theme={theme}
            isSelected={selectedBlockId === block.id}
            isEditing={isEditing}
            onClick={onBlockClick ? () => onBlockClick(block.id) : undefined}
            previewMode={previewMode}
          >
            {renderBlock(block)}
          </BentoCell>
        ))}
      </div>

      {/* Responsive Styles */}
      <style>{`
        .bento-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          grid-auto-rows: minmax(150px, auto);
          gap: var(--grid-gap, 1rem);
          padding: var(--grid-gap, 1rem);
        }
        
        /* Ensure cells have proper min-height */
        .bento-grid > .bento-cell {
          min-height: 150px;
        }

        /* Tablet: 2 columns */
        @media (max-width: 1024px) {
          .bento-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 1rem !important;
            padding: 1rem !important;
          }

          .bento-grid > .bento-cell {
            /* Override CSS custom properties to force auto positioning */
            --cell-grid-column: auto !important;
            --cell-grid-row: auto !important;
            grid-column: auto !important;
            grid-row: auto !important;
          }
          
          /* Allow wide blocks to span 2 columns on tablet */
          .bento-grid > .bento-cell[data-wide="true"] {
            grid-column: span 2 !important;
          }
        }

        /* Mobile: 1 column */
        @media (max-width: 640px) {
          .bento-grid {
            grid-template-columns: 1fr !important;
            gap: 0.75rem !important;
            padding: 0.75rem !important;
          }
          
          .bento-grid > .bento-cell {
            /* Override CSS custom properties to force single column */
            --cell-grid-column: 1 !important;
            --cell-grid-row: auto !important;
            grid-column: 1 !important;
            grid-row: auto !important;
            min-height: 120px;
          }
          
          /* Hero blocks should be taller on mobile */
          .bento-grid > .bento-cell[data-block-type="hero"] {
            min-height: 200px;
          }
          
          /* Gallery blocks should be taller on mobile */
          .bento-grid > .bento-cell[data-block-type="gallery"] {
            min-height: 250px;
          }
          
          /* Map blocks need more height on mobile */
          .bento-grid > .bento-cell[data-block-type="map"] {
            min-height: 280px;
          }
        }

        /* ================================================================== */
        /* PREVIEW MODE OVERRIDES (for builder preview - ignores viewport)   */
        /* ================================================================== */
        
        /* Tablet preview mode */
        .bento-grid--tablet {
          grid-template-columns: repeat(2, 1fr) !important;
          gap: 1rem !important;
          padding: 1rem !important;
        }
        
        .bento-grid--tablet > .bento-cell {
          min-height: 140px;
        }
        
        /* Mobile preview mode */
        .bento-grid--mobile {
          grid-template-columns: 1fr !important;
          gap: 0.75rem !important;
          padding: 0.75rem !important;
        }
        
        .bento-grid--mobile > .bento-cell {
          min-height: 120px;
        }
        
        .bento-grid--mobile > .bento-cell[data-block-type="hero"] {
          min-height: 200px;
        }
        
        .bento-grid--mobile > .bento-cell[data-block-type="gallery"] {
          min-height: 250px;
        }
        
        .bento-grid--mobile > .bento-cell[data-block-type="map"] {
          min-height: 280px;
        }

        ${theme.enableAnimations ? `
          .bento-cell {
            animation: fadeIn 0.3s ease-out;
          }

          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes scaleIn {
            from {
              opacity: 0;
              transform: scale(0.95);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
        ` : ''}

        ${theme.enableHoverEffects ? `
          .bento-cell {
            transition: transform 0.2s ease, box-shadow 0.2s ease;
          }
          
          .bento-cell:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 25px -5px rgb(0 0 0 / 0.1);
          }
          
          @media (max-width: 640px) {
            .bento-cell:hover {
              transform: none;
            }
          }
        ` : ''}
      `}</style>
    </div>
  )
}
