import { useState, useRef, useEffect, ReactNode } from 'react'

interface Option {
  value: string
  label: string
}

interface CustomSelectProps {
  value: string
  onChange: (value: string) => void
  options: Option[]
  placeholder?: string
  label?: string
  className?: string
  icon?: ReactNode
  required?: boolean
  name?: string
  fullWidth?: boolean
}

export const CustomSelect = ({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  label,
  className = '',
  icon,
  fullWidth = false
}: CustomSelectProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  
  const selectedOption = options.find(opt => opt.value === value)
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={`relative ${fullWidth ? 'w-full' : ''} ${className}`} ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
        </label>
      )}
      
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`
          flex items-center justify-between gap-2
          ${fullWidth ? 'w-full' : 'min-w-[140px]'}
          px-4 py-3
          bg-white border rounded-xl
          text-sm text-left
          hover:border-orange-300 hover:shadow-sm
          focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400
          transition-all duration-200
          ${isOpen ? 'border-orange-400 ring-2 ring-orange-500/20' : 'border-gray-200'}
        `}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {icon && (
            <span className="text-gray-400 flex-shrink-0">
              {icon}
            </span>
          )}
          <span className={`truncate ${selectedOption ? 'text-gray-900' : 'text-gray-400'}`}>
            {selectedOption?.label || placeholder}
          </span>
        </div>
        
        <svg 
          className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="
          absolute z-[9999] top-full left-0 right-0 mt-2
          bg-white rounded-xl border border-gray-100
          shadow-xl shadow-gray-200/50
          overflow-hidden
        ">
          <div className="py-1 max-h-[240px] overflow-y-auto">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value)
                  setIsOpen(false)
                }}
                className={`
                  w-full px-4 py-2.5 text-left text-sm
                  flex items-center justify-between
                  transition-all duration-150
                  ${option.value === value 
                    ? 'bg-orange-50 text-orange-600 font-medium' 
                    : 'text-gray-700 hover:bg-gray-50'
                  }
                `}
              >
                <span>{option.label}</span>
                {option.value === value && (
                  <svg className="w-4 h-4 text-orange-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomSelect
