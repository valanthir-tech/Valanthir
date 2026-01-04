// ============================================================================
// BentoCell Component - Individual Grid Cell
// ============================================================================

import React from 'react'
import type { DineLinkBlock, ThemeConfig } from '../types'
import { 
  BORDER_RADIUS_MAP, 
  PADDING_MAP, 
  SHADOW_MAP,
  CARD_STYLE_MAP 
} from '../constants'

// ============================================================================
// TYPES
// ============================================================================

interface BentoCellProps {
  block: DineLinkBlock
  theme: ThemeConfig
  isSelected?: boolean
  isEditing?: boolean
  onClick?: () => void
  children: React.ReactNode
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function BentoCell({
  block,
  theme,
  isSelected = false,
  isEditing = false,
  onClick,
  children,
}: BentoCellProps) {
  // Get styles from block settings or theme defaults
  const borderRadius = block.settings.borderRadius 
    ? BORDER_RADIUS_MAP[block.settings.borderRadius] 
    : BORDER_RADIUS_MAP[theme.borderRadius]

  const padding = PADDING_MAP[block.settings.padding] || PADDING_MAP.md

  const backgroundColor = block.settings.backgroundColor || theme.cardBackground

  const cardStyles = CARD_STYLE_MAP[theme.cardStyle]
  const shadow = block.settings.shadow 
    ? SHADOW_MAP[block.settings.shadow]
    : (theme.enableShadows ? cardStyles.shadow : 'none')

  // Cell styles
  const cellStyle: React.CSSProperties = {
    gridColumn: block.grid_column,
    gridRow: block.grid_row,
    backgroundColor,
    borderRadius,
    padding: block.settings.scrollable ? 0 : padding,
    boxShadow: shadow,
    border: cardStyles.border,
    backdropFilter: cardStyles.backdrop !== 'none' ? cardStyles.backdrop : undefined,
    overflow: block.settings.scrollable ? 'hidden' : 'visible',
    position: 'relative',
    transition: theme.enableHoverEffects ? 'all 0.2s ease' : 'none',
    cursor: isEditing ? 'pointer' : 'default',
    outline: isSelected ? `2px solid ${theme.primaryColor}` : 'none',
    outlineOffset: isSelected ? '2px' : '0',
  }

  // Scrollable content wrapper
  const scrollableStyle: React.CSSProperties = block.settings.scrollable ? {
    height: '100%',
    overflowY: 'auto',
    padding,
    scrollbarWidth: 'thin',
    scrollbarColor: `${theme.mutedTextColor}40 transparent`,
  } : {}

  return (
    <div
      className={`bento-cell ${isSelected ? 'bento-cell--selected' : ''}`}
      style={cellStyle}
      onClick={onClick}
      role={isEditing ? 'button' : undefined}
      tabIndex={isEditing ? 0 : undefined}
      onKeyDown={isEditing ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick?.()
        }
      } : undefined}
    >
      {/* Selection indicator for editing mode */}
      {isEditing && isSelected && (
        <div 
          className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center z-10"
          style={{ backgroundColor: theme.primaryColor }}
        >
          <svg 
            className="w-4 h-4 text-white" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M5 13l4 4L19 7" 
            />
          </svg>
        </div>
      )}

      {/* Block type indicator for editing mode */}
      {isEditing && (
        <div 
          className="absolute top-2 left-2 text-xs px-2 py-1 rounded opacity-70 z-10"
          style={{ 
            backgroundColor: theme.primaryColor + '20',
            color: theme.primaryColor,
          }}
        >
          {block.block_type}
        </div>
      )}

      {/* Content */}
      {block.settings.scrollable ? (
        <div style={scrollableStyle} className="scrollable-content">
          {children}
        </div>
      ) : (
        children
      )}

      {/* Custom scrollbar styles */}
      {block.settings.scrollable && (
        <style>{`
          .scrollable-content::-webkit-scrollbar {
            width: 6px;
          }
          .scrollable-content::-webkit-scrollbar-track {
            background: transparent;
          }
          .scrollable-content::-webkit-scrollbar-thumb {
            background-color: ${theme.mutedTextColor}40;
            border-radius: 3px;
          }
          .scrollable-content::-webkit-scrollbar-thumb:hover {
            background-color: ${theme.mutedTextColor}60;
          }
        `}</style>
      )}
    </div>
  )
}
