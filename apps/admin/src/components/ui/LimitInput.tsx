import { useState, useEffect } from 'react'
import { Infinity } from 'lucide-react'

// ============================================================================
// Types
// ============================================================================

export interface LimitInputProps {
  label: string
  value: number
  onChange: (value: number) => void
  description?: string
  min?: number
  max?: number
  icon?: React.ReactNode
  disabled?: boolean
}

// ============================================================================
// LimitInput Component
// ============================================================================

/**
 * LimitInput - Input component for configuring plan limits
 * 
 * Features:
 * - Toggle between numeric value and unlimited (-1)
 * - Visual indicator for unlimited state
 * - Description text support
 * - Icon support
 * - Min/max validation
 */
export const LimitInput = ({
  label,
  value,
  onChange,
  description,
  min = 0,
  max,
  icon,
  disabled = false
}: LimitInputProps) => {
  const isUnlimited = value === -1
  const [localValue, setLocalValue] = useState<string>(isUnlimited ? '' : value.toString())

  // Sync local value when prop changes
  useEffect(() => {
    if (!isUnlimited) {
      setLocalValue(value.toString())
    }
  }, [value, isUnlimited])

  const handleUnlimitedToggle = (checked: boolean) => {
    if (checked) {
      onChange(-1)
      setLocalValue('')
    } else {
      const defaultValue = min > 0 ? min : 10
      onChange(defaultValue)
      setLocalValue(defaultValue.toString())
    }
  }

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    setLocalValue(inputValue)
    
    const numValue = parseInt(inputValue)
    if (!isNaN(numValue)) {
      // Apply min/max constraints
      let constrainedValue = numValue
      if (numValue < min) constrainedValue = min
      if (max !== undefined && numValue > max) constrainedValue = max
      onChange(constrainedValue)
    } else if (inputValue === '') {
      onChange(min)
    }
  }

  return (
    <div className={`space-y-2 ${disabled ? 'opacity-60 pointer-events-none' : ''}`}>
      {/* Label Row */}
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
          {icon && <span className="text-gray-400">{icon}</span>}
          {label}
        </label>
        <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isUnlimited}
            onChange={(e) => handleUnlimitedToggle(e.target.checked)}
            disabled={disabled}
            className="w-4 h-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500 cursor-pointer"
          />
          <span className="text-gray-600">Unlimited</span>
        </label>
      </div>
      
      {/* Input or Unlimited Display */}
      {!isUnlimited ? (
        <input
          type="number"
          value={localValue}
          onChange={handleValueChange}
          min={min}
          max={max}
          disabled={disabled}
          className="w-full px-3 py-2.5 border border-gray-300 rounded-lg 
                     focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent
                     disabled:bg-gray-100 disabled:cursor-not-allowed
                     text-gray-900 placeholder-gray-400"
          placeholder={`Minimum ${min}`}
        />
      ) : (
        <div className="px-4 py-2.5 bg-gradient-to-r from-green-50 to-emerald-50 
                        border border-green-200 rounded-lg text-green-700 
                        flex items-center justify-center gap-2 font-medium">
          <Infinity className="w-5 h-5" />
          <span>Unlimited</span>
        </div>
      )}
      
      {/* Description */}
      {description && (
        <p className="text-xs text-gray-500 mt-1">{description}</p>
      )}
    </div>
  )
}

export default LimitInput
