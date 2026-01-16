// ============================================================================
// DineLink Website Builder - Grid Helper Utilities
// ============================================================================

import type { GridPosition, BlockType, DineLinkBlock } from '../types'
import { DEFAULT_BLOCK_POSITIONS, GRID_CONFIGS } from '../constants'

// ============================================================================
// GRID POSITION PARSING
// ============================================================================

/**
 * Parse CSS grid position string to start and end values
 * @example "1 / 3" -> { start: 1, end: 3 }
 */
export function parseGridPosition(position: string): { start: number; end: number } {
  const parts = position.split('/').map(p => parseInt(p.trim(), 10))
  return {
    start: parts[0] || 1,
    end: parts[1] || parts[0] + 1 || 2,
  }
}

/**
 * Create CSS grid position string from start and end values
 */
export function createGridPosition(start: number, end: number): string {
  return `${start} / ${end}`
}

/**
 * Get span (number of cells) from a grid position
 */
export function getSpan(position: string): number {
  const { start, end } = parseGridPosition(position)
  return end - start
}

// ============================================================================
// GRID LAYOUT CALCULATIONS
// ============================================================================

/**
 * Calculate the total rows needed for a set of blocks
 */
export function calculateTotalRows(blocks: DineLinkBlock[]): number {
  let maxRow = 1
  blocks.forEach(block => {
    const { end } = parseGridPosition(block.grid_row)
    if (end > maxRow) maxRow = end
  })
  return maxRow
}

/**
 * Find the next available position for a new block
 */
export function findNextAvailablePosition(
  blocks: DineLinkBlock[],
  columns: number = 4
): GridPosition {
  // Create a grid occupancy map
  const totalRows = calculateTotalRows(blocks) + 1
  const occupancy: boolean[][] = Array(totalRows + 1)
    .fill(null)
    .map(() => Array(columns + 1).fill(false))

  // Mark occupied cells
  blocks.forEach(block => {
    const col = parseGridPosition(block.grid_column)
    const row = parseGridPosition(block.grid_row)

    for (let r = row.start; r < row.end; r++) {
      for (let c = col.start; c < col.end; c++) {
        if (occupancy[r] && occupancy[r][c] !== undefined) {
          occupancy[r][c] = true
        }
      }
    }
  })

  // Find first available cell
  for (let row = 1; row <= totalRows; row++) {
    for (let col = 1; col <= columns; col++) {
      if (!occupancy[row]?.[col]) {
        return {
          column: createGridPosition(col, col + 1),
          row: createGridPosition(row, row + 1),
        }
      }
    }
  }

  // If no space found, add to new row
  return {
    column: '1 / 2',
    row: createGridPosition(totalRows, totalRows + 1),
  }
}

/**
 * Get default position for a block type, or find available position
 */
export function getPositionForBlockType(
  blockType: BlockType,
  existingBlocks: DineLinkBlock[]
): GridPosition {
  const defaultPos = DEFAULT_BLOCK_POSITIONS[blockType]

  // If no default position (e.g., disabled block type), find available position
  if (!defaultPos) {
    return findNextAvailablePosition(existingBlocks)
  }

  // Check if default position is available
  const isOccupied = existingBlocks.some(block => {
    const blockCol = parseGridPosition(block.grid_column)
    const blockRow = parseGridPosition(block.grid_row)
    const defCol = parseGridPosition(defaultPos.column)
    const defRow = parseGridPosition(defaultPos.row)

    // Check for overlap
    const colOverlap = blockCol.start < defCol.end && blockCol.end > defCol.start
    const rowOverlap = blockRow.start < defRow.end && blockRow.end > defRow.start

    return colOverlap && rowOverlap
  })

  if (!isOccupied) {
    return defaultPos
  }

  return findNextAvailablePosition(existingBlocks)
}

// ============================================================================
// RESPONSIVE GRID
// ============================================================================

/**
 * Convert desktop grid position to mobile (single column)
 */
export function toMobilePosition(
  block: DineLinkBlock,
  mobileOrder: number
): { column: string; row: string; order: number } {
  return {
    column: '1 / 2',
    row: 'auto',
    order: block.mobile_order || mobileOrder,
  }
}

/**
 * Sort blocks for mobile layout based on importance and order
 */
export function sortBlocksForMobile(blocks: DineLinkBlock[]): DineLinkBlock[] {
  const priorityOrder: BlockType[] = [
    'logo',
    'hero',
    'order',
    'reservation',
    'contact',
    'hours',
    'menu',
    'specials',
    'about',
    'gallery',
    'testimonials',
    'social',
    'map',
    'video',
    'custom',
  ]

  return [...blocks].sort((a, b) => {
    // First sort by mobile_order if set
    if (a.mobile_order !== b.mobile_order) {
      return a.mobile_order - b.mobile_order
    }

    // Then by priority order
    const aPriority = priorityOrder.indexOf(a.block_type as BlockType)
    const bPriority = priorityOrder.indexOf(b.block_type as BlockType)

    if (aPriority !== bPriority) {
      return aPriority - bPriority
    }

    // Finally by sort_order
    return a.sort_order - b.sort_order
  })
}

// ============================================================================
// CSS GENERATION
// ============================================================================

/**
 * Generate CSS Grid template for desktop
 */
export function generateGridTemplate(columns: number, gap: string): string {
  return `
    display: grid;
    grid-template-columns: repeat(${columns}, 1fr);
    grid-auto-rows: minmax(150px, auto);
    gap: ${gap};
  `
}

/**
 * Generate cell CSS for a block
 */
export function generateCellStyles(block: DineLinkBlock): React.CSSProperties {
  return {
    gridColumn: block.grid_column,
    gridRow: block.grid_row,
  }
}

/**
 * Generate responsive CSS for grid
 */
export function generateResponsiveGridCSS(): string {
  return `
    @media (min-width: 1024px) {
      grid-template-columns: repeat(${GRID_CONFIGS.desktop.columns}, 1fr);
      gap: ${GRID_CONFIGS.desktop.gap};
    }
    
    @media (min-width: 640px) and (max-width: 1023px) {
      grid-template-columns: repeat(${GRID_CONFIGS.tablet.columns}, 1fr);
      gap: ${GRID_CONFIGS.tablet.gap};
    }
    
    @media (max-width: 639px) {
      grid-template-columns: repeat(${GRID_CONFIGS.mobile.columns}, 1fr);
      gap: ${GRID_CONFIGS.mobile.gap};
    }
  `
}

// ============================================================================
// BLOCK MANIPULATION
// ============================================================================

/**
 * Resize a block to new dimensions
 */
export function resizeBlock(
  block: DineLinkBlock,
  newColSpan: number,
  newRowSpan: number
): Partial<DineLinkBlock> {
  const col = parseGridPosition(block.grid_column)
  const row = parseGridPosition(block.grid_row)

  return {
    grid_column: createGridPosition(col.start, col.start + newColSpan),
    grid_row: createGridPosition(row.start, row.start + newRowSpan),
  }
}

/**
 * Move a block to a new position
 */
export function moveBlock(
  block: DineLinkBlock,
  newColStart: number,
  newRowStart: number
): Partial<DineLinkBlock> {
  const colSpan = getSpan(block.grid_column)
  const rowSpan = getSpan(block.grid_row)

  return {
    grid_column: createGridPosition(newColStart, newColStart + colSpan),
    grid_row: createGridPosition(newRowStart, newRowStart + rowSpan),
  }
}

/**
 * Check if two blocks overlap
 */
export function doBlocksOverlap(block1: DineLinkBlock, block2: DineLinkBlock): boolean {
  const col1 = parseGridPosition(block1.grid_column)
  const row1 = parseGridPosition(block1.grid_row)
  const col2 = parseGridPosition(block2.grid_column)
  const row2 = parseGridPosition(block2.grid_row)

  const colOverlap = col1.start < col2.end && col1.end > col2.start
  const rowOverlap = row1.start < row2.end && row1.end > row2.start

  return colOverlap && rowOverlap
}

/**
 * Validate that blocks don't overlap
 */
export function validateGridLayout(blocks: DineLinkBlock[]): {
  isValid: boolean
  overlappingBlocks: Array<[string, string]>
} {
  const overlapping: Array<[string, string]> = []

  for (let i = 0; i < blocks.length; i++) {
    for (let j = i + 1; j < blocks.length; j++) {
      if (doBlocksOverlap(blocks[i], blocks[j])) {
        overlapping.push([blocks[i].id, blocks[j].id])
      }
    }
  }

  return {
    isValid: overlapping.length === 0,
    overlappingBlocks: overlapping,
  }
}
