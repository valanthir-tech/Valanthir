import { InputHTMLAttributes, ReactNode } from 'react'

export type InputVariant = 'default' | 'error' | 'success'
export type InputSize = 'sm' | 'md' | 'lg'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant
  inputSize?: InputSize
  error?: string
  helperText?: string
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  fullWidth?: boolean
}

export interface TextAreaProps extends InputHTMLAttributes<HTMLTextAreaElement> {
  variant?: InputVariant
  inputSize?: InputSize
  error?: string
  helperText?: string
  rows?: number
  maxLength?: number
  showCharCount?: boolean
  fullWidth?: boolean
}
