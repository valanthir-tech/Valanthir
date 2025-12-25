import { useState, useEffect, useRef } from 'react'

interface TimeFilterDropdownProps {
  value: 'today' | 'week' | 'month'
  onChange: (value: 'today' | 'week' | 'month') => void
}

export const TimeFilterDropdown = ({ 
  value, 
  onChange 
}: TimeFilterDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  
  const options = [
    { value: 'today' as const, label: 'Today', icon: '📅' },
    { value: 'week' as const, label: 'This Week', icon: '📆' },
    { value: 'month' as const, label: 'This Month', icon: '🗓️' }
  ]
  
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
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`
          flex items-center gap-2 px-4 py-2.5
          bg-white border rounded-xl
          text-sm font-medium text-gray-700
          hover:border-orange-300 hover:shadow-sm
          focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400
          transition-all duration-200
          ${isOpen ? 'border-orange-400 ring-2 ring-orange-500/20' : 'border-gray-200'}
        `}
      >
        <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span className="text-gray-900">{selectedOption?.label}</span>
        <svg 
          className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="
          absolute z-50 top-full right-0 mt-2
          bg-white rounded-xl border border-gray-100
          shadow-xl shadow-gray-200/50
          overflow-hidden min-w-[160px]
          animate-in fade-in slide-in-from-top-2
        ">
          <div className="py-1">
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
                  flex items-center gap-3
                  transition-all duration-150
                  ${option.value === value 
                    ? 'bg-orange-50 text-orange-600' 
                    : 'text-gray-700 hover:bg-gray-50'
                  }
                `}
              >
                <span className="text-base">{option.icon}</span>
                <span className={option.value === value ? 'font-medium' : ''}>{option.label}</span>
                {option.value === value && (
                  <svg className="w-4 h-4 text-orange-500 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
