import { ReactNode, useState } from 'react'

// Chart Tab Component (TailAdmin style)
interface ChartTabProps {
  options: { id: string; label: string }[]
  selected: string
  onChange: (id: string) => void
}

export const ChartTab = ({ options, selected, onChange }: ChartTabProps) => {
  const getButtonClass = (id: string) =>
    selected === id
      ? 'shadow-sm text-gray-900 bg-white'
      : 'text-gray-500 hover:text-gray-900'

  return (
    <div className="flex items-center gap-0.5 rounded-lg bg-gray-100 p-0.5">
      {options.map((option) => (
        <button
          key={option.id}
          onClick={() => onChange(option.id)}
          className={`px-3 py-2 font-medium rounded-md text-sm transition-all ${getButtonClass(option.id)}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

// Chart Card Container (TailAdmin style)
interface ChartCardProps {
  title: string
  subtitle?: string
  children: ReactNode
  headerRight?: ReactNode
  noPadding?: boolean
}

export const ChartCard = ({ 
  title, 
  subtitle, 
  children, 
  headerRight,
  noPadding = false 
}: ChartCardProps) => {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-5 pb-5 pt-5 sm:px-6 sm:pt-6">
      <div className="flex flex-col gap-5 mb-6 sm:flex-row sm:justify-between">
        <div className="w-full">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          {subtitle && (
            <p className="mt-1 text-gray-500 text-sm">{subtitle}</p>
          )}
        </div>
        {headerRight && (
          <div className="flex items-start w-full gap-3 sm:justify-end">
            {headerRight}
          </div>
        )}
      </div>
      <div className={noPadding ? '' : ''}>
        {children}
      </div>
    </div>
  )
}

// Dropdown Component (TailAdmin style)
interface DropdownProps {
  isOpen: boolean
  onClose: () => void
  children: ReactNode
  className?: string
}

export const Dropdown = ({ isOpen, onClose, children, className = '' }: DropdownProps) => {
  if (!isOpen) return null
  
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className={`absolute right-0 top-full mt-2 z-50 bg-white rounded-lg shadow-lg border border-gray-200 ${className}`}>
        {children}
      </div>
    </>
  )
}

interface DropdownItemProps {
  children: ReactNode
  onClick?: () => void
}

export const DropdownItem = ({ children, onClick }: DropdownItemProps) => (
  <button
    onClick={onClick}
    className="flex w-full px-3 py-2 text-left text-sm text-gray-600 rounded-lg hover:bg-gray-100 hover:text-gray-800"
  >
    {children}
  </button>
)

// More Dots Icon
export const MoreDotsIcon = ({ className = '' }: { className?: string }) => (
  <svg className={`w-6 h-6 ${className}`} fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
  </svg>
)

export default ChartCard
