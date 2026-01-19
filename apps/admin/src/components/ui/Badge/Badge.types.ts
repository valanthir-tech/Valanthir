import { ReactNode } from 'react'

export type BadgeVariant = 'default' | 'info' | 'success' | 'warning' | 'danger' | 'neutral'
export type BadgeSize = 'sm' | 'md'

export interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  size?: BadgeSize
  className?: string
  dot?: boolean
  startIcon?: ReactNode
  endIcon?: ReactNode
}
