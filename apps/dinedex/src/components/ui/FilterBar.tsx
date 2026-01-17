import { ReactNode, useState, useRef, useEffect } from 'react'

interface FilterBarProps {
  children: ReactNode
  className?: string
}

interface FilterSelectProps {
  label?: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  className?: string
  icon?: ReactNode
}

interface FilterSearchProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

// Main FilterBar container
export const FilterBar = ({ children, className = '' }: FilterBarProps) => {
  return (
    <div className={`
      bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-gray-100/50 p-3 sm:p-4 md:p-5
      flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-3 sm:gap-4 md:gap-5
      shadow-sm
      ${className}
    `}>
      {children}
    </div>
  )
}

// Custom Select with dropdown
export const FilterSelect = ({
  label,
  value,
  onChange,
  options,
  className = '',
  icon
}: FilterSelectProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  
  const selectedOption = options.find(opt => opt.value === value)
  
  // Close dropdown when clicking outside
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
    <div className={`relative z-10 w-full sm:w-auto ${className}`} ref={dropdownRef}>
      {label && (
        <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5 block">
          {label}
        </label>
      )}
      
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`
          group flex items-center justify-between gap-2 sm:gap-3 w-full sm:min-w-[140px]
          px-3 sm:px-4 py-2.5 
          bg-white/80 backdrop-blur-sm
          border border-gray-200/80 rounded-xl
          text-sm font-medium text-gray-700
          hover:border-orange-300 hover:bg-white
          focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400
          transition-all duration-200
          touch-manipulation min-h-[44px]
          ${isOpen ? 'border-orange-400 ring-2 ring-orange-500/20 bg-white' : ''}
        `}
      >
        <div className="flex items-center gap-2 min-w-0">
          {icon && (
            <span className="text-gray-400 group-hover:text-orange-500 transition-colors flex-shrink-0">
              {icon}
            </span>
          )}
          <span className="text-gray-900 truncate">{selectedOption?.label || 'Select...'}</span>
        </div>
        
        {/* Chevron Icon */}
        <svg 
          className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-orange-500' : ''}`}
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="
          absolute z-[100] top-full left-0 right-0 mt-2
          bg-white rounded-xl border border-gray-100
          shadow-xl shadow-gray-200/50
          overflow-hidden
          animate-in fade-in slide-in-from-top-2 duration-200
        ">
          <div className="py-1 max-h-[280px] overflow-y-auto overscroll-contain">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value)
                  setIsOpen(false)
                }}
                className={`
                  w-full px-3 sm:px-4 py-3 sm:py-2.5 text-left text-sm
                  flex items-center gap-2 sm:gap-3
                  transition-all duration-150
                  touch-manipulation min-h-[44px]
                  ${option.value === value 
                    ? 'bg-orange-50 text-orange-600 font-medium' 
                    : 'text-gray-700 hover:bg-gray-50 active:bg-gray-100'
                  }
                `}
              >
                {/* Checkmark for selected */}
                <span className={`w-4 h-4 flex items-center justify-center ${option.value === value ? 'opacity-100' : 'opacity-0'}`}>
                  <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Search filter
export const FilterSearch = ({
  value,
  onChange,
  placeholder = 'Search...',
  className = ''
}: FilterSearchProps) => {
  const [isFocused, setIsFocused] = useState(false)
  
  return (
    <div className={`relative w-full sm:flex-1 sm:min-w-[180px] md:min-w-[200px] ${className}`}>
      <div className={`
        relative flex items-center
        bg-white/80 backdrop-blur-sm
        border rounded-xl
        transition-all duration-200
        ${isFocused 
          ? 'border-orange-400 ring-2 ring-orange-500/20 ring-offset-0 bg-white' 
          : 'border-gray-200/80 hover:border-gray-300'
        }
      `}>
        {/* Search Icon */}
        <svg 
          className={`w-5 h-5 absolute left-3 sm:left-3.5 transition-colors duration-200 ${isFocused ? 'text-orange-500' : 'text-gray-400'}`}
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className="
            w-full pl-10 sm:pl-11 pr-10 sm:pr-4 py-2.5
            bg-transparent
            text-sm text-gray-900 placeholder:text-gray-400
            focus:outline-none
            min-h-[44px]
          "
        />
        
        {/* Clear button */}
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-2 sm:right-3 p-1.5 rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors touch-manipulation"
          >
            <svg className="w-4 h-4 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}

// Results count display
export const FilterResults = ({ 
  shown, 
  total 
}: { 
  shown: number
  total: number 
}) => {
  return (
    <div className="text-xs sm:text-sm text-gray-500 w-full sm:w-auto sm:ml-auto whitespace-nowrap font-light text-center sm:text-right py-1">
      Showing <span className="font-medium text-gray-900">{shown}</span> of{' '}
      <span className="font-medium text-orange-500">{total}</span> results
    </div>
  )
}

export default FilterBar

