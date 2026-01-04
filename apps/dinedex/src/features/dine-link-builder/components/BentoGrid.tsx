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

  // Grid styles
  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gridAutoRows: 'minmax(150px, auto)',
    gap: gridGap,
    padding: gridGap,
    minHeight: '100vh',
    width: '100%',
    maxWidth: '1400px',
    margin: '0 auto',
  }

  return (
    <div 
      className={`dine-link-grid-container ${className}`}
      style={containerStyle}
    >
      {/* Responsive Grid */}
      <div 
        className="bento-grid"
        style={gridStyle}
      >
        {sortedBlocks.map((block) => (
          <BentoCell
            key={block.id}
            block={block}
            theme={theme}
            isSelected={selectedBlockId === block.id}
            isEditing={isEditing}
            onClick={onBlockClick ? () => onBlockClick(block.id) : undefined}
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
        }

        @media (max-width: 1024px) {
          .bento-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 0.75rem;
            padding: 0.75rem;
          }

          .bento-grid > .bento-cell {
            grid-column: auto !important;
            grid-row: auto !important;
          }
        }

        @media (max-width: 640px) {
          .bento-grid {
            grid-template-columns: 1fr;
            gap: 0.5rem;
            padding: 0.5rem;
          }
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
          .bento-cell:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 25px -5px rgb(0 0 0 / 0.1);
          }
        ` : ''}
      `}</style>
    </div>
  )
}
