import { useState } from 'react'

interface ProgressRingProps {
  value: number
  max: number
  label: string
  color?: string
  size?: number
}

export const ProgressRing = ({
  value,
  max,
  label,
  color = '#f97316',
  size = 100
}: ProgressRingProps) => {
  const [isHovered, setIsHovered] = useState(false)
  const percentage = Math.min((value / max) * 100, 100)
  const strokeWidth = 8
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (percentage / 100) * circumference
  
  // Generate a lighter version of the color for gradient
  const gradientId = `progress-gradient-${label.replace(/\s/g, '-')}`
  
  return (
    <div 
      className="flex flex-col items-center group cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative" style={{ width: size, height: size }}>
        {/* Glow effect on hover */}
        <div 
          className="absolute inset-0 rounded-full blur-xl transition-opacity duration-300"
          style={{ 
            background: `radial-gradient(circle, ${color}30 0%, transparent 70%)`,
            opacity: isHovered ? 1 : 0,
            transform: 'scale(1.2)'
          }}
        />
        
        <svg className="w-full h-full transform -rotate-90 relative z-10">
          <defs>
            {/* Gradient for progress ring */}
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={color} />
              <stop offset="100%" stopColor={color} stopOpacity="0.7" />
            </linearGradient>
            {/* Drop shadow filter */}
            <filter id="ring-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor={color} floodOpacity="0.3" />
            </filter>
          </defs>
          
          {/* Background circle with subtle pattern */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f3f4f6"
            strokeWidth={strokeWidth}
            className="transition-all duration-300"
          />
          
          {/* Subtle inner track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius - 2}
            fill="none"
            stroke="#f9fafb"
            strokeWidth={2}
          />
          
          {/* Progress circle with gradient */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            filter={isHovered ? "url(#ring-shadow)" : undefined}
            className="transition-all duration-500 ease-out"
            style={{
              transform: isHovered ? 'scale(1.02)' : 'scale(1)',
              transformOrigin: 'center'
            }}
          />
          
          {/* Animated endpoint dot */}
          {percentage > 0 && (
            <circle
              cx={size / 2 + radius * Math.cos((percentage / 100) * 2 * Math.PI - Math.PI / 2)}
              cy={size / 2 + radius * Math.sin((percentage / 100) * 2 * Math.PI - Math.PI / 2)}
              r={isHovered ? 5 : 4}
              fill={color}
              className="transition-all duration-300"
              style={{
                filter: isHovered ? `drop-shadow(0 0 4px ${color})` : 'none'
              }}
            />
          )}
        </svg>
        
        {/* Center content with glass effect */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
          <div className={`transition-all duration-300 ${isHovered ? 'scale-110' : 'scale-100'}`}>
            <span className="text-xl font-bold bg-gradient-to-br from-gray-800 to-gray-600 bg-clip-text text-transparent">
              {Math.round(percentage)}%
            </span>
          </div>
        </div>
      </div>
      
      {/* Label with hover effect */}
      <span className={`text-xs mt-3 text-center transition-all duration-200 ${
        isHovered ? 'text-gray-800 font-semibold' : 'text-gray-600 font-medium'
      }`}>
        {label}
      </span>
    </div>
  )
}
