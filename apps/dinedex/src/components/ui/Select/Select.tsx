import { useState, useRef, useEffect } from 'react'
import { SelectProps, SelectOption, SelectOptionGroup } from './Select.types'

/**
 * Select Component
 * Unified dropdown component merging CustomSelect and FilterSelect
 * 
 * Features:
 * - Single and multi-select support
 * - Searchable with filtering
 * - Option groups
 * - Error states
 * - Icon support
 * - Multiple variants (default, filter, error)
 * - Consistent DineDex styling
 */
const Select = ({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  label,
  error,
  helperText,
  variant = 'default',
  size = 'md',
  icon,
  searchable = false,
  multiple = false,
  disabled = false,
  required = false,
  fullWidth = false,
  maxHeight = 240,
  className = '',
  emptyMessage = 'No options found',
  renderOption
}: SelectProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Flatten grouped options
  const flatOptions: SelectOption[] = options.flatMap(opt => 
    'options' in opt ? opt.options : opt
  )

  // Filter options based on search
  const filteredOptions = searchQuery
    ? flatOptions.filter(opt =>
        opt.label.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : flatOptions

  // Get selected option(s)
  const selectedValues = Array.isArray(value) ? value : [value]
  const selectedOptions = flatOptions.filter(opt =>
    selectedValues.includes(opt.value)
  )
  const selectedLabel = selectedOptions.map(opt => opt.label).join(', ') || placeholder

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setSearchQuery('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Focus search input when opening
  useEffect(() => {
    if (isOpen && searchable && searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [isOpen, searchable])

  const handleSelect = (optionValue: string) => {
    if (multiple) {
      const newValue = selectedValues.includes(optionValue)
        ? selectedValues.filter(v => v !== optionValue)
        : [...selectedValues, optionValue]
      onChange(newValue)
    } else {
      onChange(optionValue)
      setIsOpen(false)
      setSearchQuery('')
    }
  }

  const baseStyles = `
    relative
    ${fullWidth ? 'w-full' : 'min-w-[140px]'}
    ${className}
  `

  const triggerVariants = {
    default: `
      bg-white border-gray-200
      hover:border-orange-300 hover:shadow-sm
      focus:ring-orange-500/20 focus:border-orange-400
      ${isOpen ? 'border-orange-400 ring-2 ring-orange-500/20' : ''}
      ${error ? 'border-red-300 focus:ring-red-500/20 focus:border-red-400' : ''}
    `,
    filter: `
      bg-white/80 backdrop-blur-sm border-gray-200/80
      hover:border-orange-300 hover:bg-white
      focus:ring-orange-500/20 focus:border-orange-400
      ${isOpen ? 'border-orange-400 ring-2 ring-orange-500/20 bg-white' : ''}
    `,
    error: `
      bg-red-50/50 border-red-300
      focus:ring-red-500/20 focus:border-red-400
    `
  }

  const sizes = {
    sm: 'px-3 py-2 text-xs',
    md: 'px-4 py-3 text-sm',
    lg: 'px-5 py-4 text-base'
  }

  const selectVariant = error ? 'error' : variant

  return (
    <div className={baseStyles} ref={dropdownRef}>
      {label && (
        <label className={`
          block mb-1.5 font-medium
          ${variant === 'filter' ? 'text-xs text-gray-400 uppercase tracking-wider' : 'text-sm text-gray-700'}
        `}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          group flex items-center justify-between gap-3 w-full
          border rounded-xl text-left
          transition-all duration-200
          focus:outline-none focus:ring-2
          disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50
          ${triggerVariants[selectVariant]}
          ${sizes[size]}
        `}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {icon && (
            <span className={`flex-shrink-0 ${variant === 'filter' ? 'text-gray-400 group-hover:text-orange-500' : 'text-gray-400'} transition-colors`}>
              {icon}
            </span>
          )}
          <span className={`truncate ${selectedOptions.length > 0 ? 'text-gray-900 font-medium' : 'text-gray-400'}`}>
            {selectedLabel}
          </span>
          {multiple && selectedOptions.length > 0 && (
            <span className="flex-shrink-0 px-1.5 py-0.5 bg-orange-100 text-orange-700 text-xs font-medium rounded">
              {selectedOptions.length}
            </span>
          )}
        </div>

        <svg
          className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-orange-500' : 'text-gray-400'
          }`}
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
          {searchable && (
            <div className="p-2 border-b border-gray-100">
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="
                  w-full px-3 py-2 text-sm
                  border border-gray-200 rounded-lg
                  focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400
                "
              />
            </div>
          )}

          <div className="py-1 overflow-y-auto" style={{ maxHeight }}>
            {filteredOptions.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-gray-400">
                {emptyMessage}
              </div>
            ) : (
              <>
                {options.some(opt => 'options' in opt) ? (
                  // Render grouped options
                  (options as SelectOptionGroup[]).map((group, idx) => (
                    <div key={idx}>
                      <div className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50">
                        {group.label}
                      </div>
                      {group.options
                        .filter(opt =>
                          !searchQuery || opt.label.toLowerCase().includes(searchQuery.toLowerCase())
                        )
                        .map(option => (
                          <OptionItem
                            key={option.value}
                            option={option}
                            isSelected={selectedValues.includes(option.value)}
                            multiple={multiple}
                            onClick={() => handleSelect(option.value)}
                            renderOption={renderOption}
                          />
                        ))}
                    </div>
                  ))
                ) : (
                  // Render flat options
                  filteredOptions.map(option => (
                    <OptionItem
                      key={option.value}
                      option={option}
                      isSelected={selectedValues.includes(option.value)}
                      multiple={multiple}
                      onClick={() => handleSelect(option.value)}
                      renderOption={renderOption}
                    />
                  ))
                )}
              </>
            )}
          </div>
        </div>
      )}

      {(error || helperText) && (
        <p className={`mt-1.5 text-xs ${error ? 'text-red-600' : 'text-gray-500'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  )
}

// Option Item Component
interface OptionItemProps {
  option: SelectOption
  isSelected: boolean
  multiple: boolean
  onClick: () => void
  renderOption?: (option: SelectOption) => React.ReactNode
}

const OptionItem = ({ option, isSelected, multiple, onClick, renderOption }: OptionItemProps) => {
  if (renderOption) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={option.disabled}
        className={`
          w-full px-4 py-2.5 text-left text-sm
          transition-all duration-150
          disabled:opacity-50 disabled:cursor-not-allowed
          ${isSelected
            ? 'bg-orange-50 text-orange-600 font-medium'
            : 'text-gray-700 hover:bg-gray-50'
          }
        `}
      >
        {renderOption(option)}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={option.disabled}
      className={`
        w-full px-4 py-2.5 text-left text-sm
        flex items-center gap-3
        transition-all duration-150
        disabled:opacity-50 disabled:cursor-not-allowed
        ${isSelected
          ? 'bg-orange-50 text-orange-600 font-medium'
          : 'text-gray-700 hover:bg-gray-50'
        }
      `}
    >
      {/* Checkmark for selected */}
      <span className={`w-4 h-4 flex items-center justify-center flex-shrink-0 ${isSelected ? 'opacity-100' : 'opacity-0'}`}>
        <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
      </span>

      <div className="flex-1 min-w-0">
        <div className="truncate">{option.label}</div>
        {option.description && (
          <div className="text-xs text-gray-500 truncate mt-0.5">{option.description}</div>
        )}
      </div>

      {multiple && isSelected && (
        <span className="flex-shrink-0 w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center">
          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </span>
      )}
    </button>
  )
}

export default Select

