import { ReactNode } from 'react'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
  description?: string
}

export interface SelectOptionGroup {
  label: string
  options: SelectOption[]
}

export type SelectVariant = 'default' | 'filter' | 'error'
export type SelectSize = 'sm' | 'md' | 'lg'

export interface SelectProps {
  value: string | string[]
  onChange: (value: string | string[]) => void
  options: SelectOption[] | SelectOptionGroup[]
  placeholder?: string
  label?: string
  error?: string
  helperText?: string
  variant?: SelectVariant
  size?: SelectSize
  icon?: ReactNode
  searchable?: boolean
  multiple?: boolean
  disabled?: boolean
  required?: boolean
  name?: string
  fullWidth?: boolean
  maxHeight?: number
  className?: string
  onSearch?: (query: string) => void
  renderOption?: (option: SelectOption) => ReactNode
  emptyMessage?: string
}
