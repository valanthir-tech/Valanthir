import { ReactNode } from 'react'

export type FormFieldVariant = 'default' | 'inline'
export type FormFieldLabelPosition = 'top' | 'left'

export interface FormFieldProps {
  label?: string
  error?: string
  helperText?: string
  required?: boolean
  optional?: boolean
  children: ReactNode
  htmlFor?: string
  variant?: FormFieldVariant
  labelPosition?: FormFieldLabelPosition
  className?: string
  labelClassName?: string
  description?: string
  tooltip?: string
  showErrorIcon?: boolean
}

export interface FormSectionProps {
  title?: string
  description?: string
  children: ReactNode
  className?: string
  divider?: boolean
}

export interface FormGroupProps {
  columns?: 1 | 2 | 3 | 4
  gap?: 'sm' | 'md' | 'lg'
  children: ReactNode
  className?: string
}
