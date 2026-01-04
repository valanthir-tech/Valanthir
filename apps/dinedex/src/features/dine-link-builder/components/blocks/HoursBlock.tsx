// ============================================================================
// HoursBlock Component
// ============================================================================

import React, { useMemo } from 'react'
import type { HoursBlockContent, ThemeConfig, DayHours } from '../../types'

interface HoursBlockProps {
  content: HoursBlockContent
  theme: ThemeConfig
  isEditing?: boolean
}

// Clock Icon
const ClockIcon = ({ className = "w-5 h-5", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

export default function HoursBlock({ content, theme, isEditing }: HoursBlockProps) {
  // Check if currently open
  const isOpen = useMemo(() => {
    if (!content.showCurrentStatus || !content.hours?.length) return null

    const now = new Date()
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const currentDay = dayNames[now.getDay()]
    const currentTime = now.getHours() * 60 + now.getMinutes()

    const todayHours = content.hours.find(h => h.day === currentDay)
    if (!todayHours || todayHours.isClosed) return false

    const parseTime = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number)
      return hours * 60 + minutes
    }

    const openTime = parseTime(todayHours.open)
    const closeTime = parseTime(todayHours.close)

    // Handle overnight hours
    if (closeTime < openTime) {
      return currentTime >= openTime || currentTime < closeTime
    }

    return currentTime >= openTime && currentTime < closeTime
  }, [content.hours, content.showCurrentStatus])

  // Get today
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const today = dayNames[new Date().getDay()]

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <ClockIcon className="w-5 h-5" style={{ color: theme.primaryColor }} />
        <h3 
          className="font-semibold text-lg"
          style={{ color: theme.textColor }}
        >
          {content.title || 'Opening Hours'}
        </h3>
      </div>

      {/* Open/Closed Status */}
      {content.showCurrentStatus && isOpen !== null && (
        <div className="mb-3">
          <span 
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              isOpen 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}
          >
            <span className={`w-2 h-2 rounded-full mr-2 ${isOpen ? 'bg-green-500' : 'bg-red-500'}`} />
            {isOpen ? 'Open Now' : 'Closed'}
          </span>
        </div>
      )}

      {/* Hours List */}
      <div className="flex-1 space-y-2">
        {content.hours?.map((dayHours: DayHours, index: number) => (
          <div 
            key={index}
            className={`flex justify-between text-sm py-1 ${
              dayHours.day === today ? 'font-semibold' : ''
            }`}
            style={{ 
              color: dayHours.day === today ? theme.primaryColor : theme.textColor 
            }}
          >
            <span>{dayHours.day}</span>
            <span style={{ color: dayHours.isClosed ? theme.mutedTextColor : 'inherit' }}>
              {dayHours.isClosed ? 'Closed' : `${dayHours.open} - ${dayHours.close}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
