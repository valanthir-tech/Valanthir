import { useState } from 'react'
import type { PieChartDataItem } from './DashboardChartTypes'

interface PieChartProps {
  data: PieChartDataItem[]
  size?: number
  showLegend?: boolean
  title?: string
}

export const PieChart = ({ 
  data, 
  size = 180,
  showLegend = true,
  title
}: PieChartProps) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const total = data.reduce((sum, item) => sum + item.value, 0)
  
  let cumulativePercent = 0
  const segments = data.map((item, index) => {
    const percent = total > 0 ? (item.value / total) * 100 : 0
    const startPercent = cumulativePercent
    cumulativePercent += percent
    
    // Calculate path for the segment
    const startAngle = (startPercent / 100) * 360 - 90
    const endAngle = (cumulativePercent / 100) * 360 - 90
    const largeArcFlag = percent > 50 ? 1 : 0
    
    const startX = 50 + 40 * Math.cos((startAngle * Math.PI) / 180)
    const startY = 50 + 40 * Math.sin((startAngle * Math.PI) / 180)
    const endX = 50 + 40 * Math.cos((endAngle * Math.PI) / 180)
    const endY = 50 + 40 * Math.sin((endAngle * Math.PI) / 180)
    
    return {
      ...item,
      percent,
      path: `M 50 50 L ${startX} ${startY} A 40 40 0 ${largeArcFlag} 1 ${endX} ${endY} Z`,
      index
    }
  })

  return (
    <div className="flex flex-col items-center">
      {title && <h4 className="text-sm font-semibold text-gray-700 mb-3">{title}</h4>}
      <div className="relative group" style={{ width: size, height: size }}>
        {/* Subtle glow effect on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-200/30 to-red-200/30 rounded-full blur-xl scale-90 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-0 relative z-10">
          <defs>
            {/* Gradient definitions for segments */}
            {segments.map((segment) => (
              <linearGradient key={`grad-${segment.index}`} id={`pie-grad-${segment.index}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={segment.color} stopOpacity="1" />
                <stop offset="100%" stopColor={segment.color} stopOpacity="0.75" />
              </linearGradient>
            ))}
            {/* Drop shadow */}
            <filter id="segment-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1" stdDeviation="2" floodOpacity="0.15" />
            </filter>
          </defs>
          
          {segments.map((segment) => (
            <g key={segment.index}>
              <path
                d={segment.path}
                fill={`url(#pie-grad-${segment.index})`}
                filter="url(#segment-shadow)"
                className="transition-all duration-300 ease-out cursor-pointer"
                style={{
                  opacity: hoveredIndex === null ? 0.92 : hoveredIndex === segment.index ? 1 : 0.45,
                  transform: hoveredIndex === segment.index ? 'scale(1.06)' : 'scale(1)',
                  transformOrigin: 'center'
                }}
                onMouseEnter={() => setHoveredIndex(segment.index)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
              {/* Highlight stroke on hover */}
              {hoveredIndex === segment.index && (
                <path
                  d={segment.path}
                  fill="none"
                  stroke="white"
                  strokeWidth="0.8"
                  className="pointer-events-none"
                  style={{
                    transform: 'scale(1.06)',
                    transformOrigin: 'center'
                  }}
                />
              )}
            </g>
          ))}
          {/* Center hole for donut effect with subtle inner shadow */}
          <circle cx="50" cy="50" r="26" fill="white" />
          <circle cx="50" cy="50" r="25" fill="white" className="drop-shadow-sm" />
        </svg>
        
        {/* Center text with glass morphism */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
          <div className="bg-white/70 backdrop-blur-sm rounded-full px-4 py-2.5 shadow-sm">
            <span className="text-xl font-bold bg-gradient-to-br from-gray-800 to-gray-600 bg-clip-text text-transparent block text-center">{total}</span>
            <span className="text-[10px] font-medium text-gray-500 uppercase tracking-wide block text-center">Total</span>
          </div>
        </div>

        {/* Modern Tooltip */}
        {hoveredIndex !== null && (
          <div 
            className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-gray-900/95 backdrop-blur-sm text-white text-xs rounded-xl px-4 py-2.5 pointer-events-none z-30 whitespace-nowrap shadow-xl border border-gray-700/50"
          >
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full ring-2 ring-white/20" style={{ backgroundColor: segments[hoveredIndex].color }} />
              <span className="font-semibold">{segments[hoveredIndex].label}</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-white/90">{segments[hoveredIndex].value}</span>
              <span className="text-gray-400">•</span>
              <span className="text-orange-400 font-medium">{segments[hoveredIndex].percent.toFixed(1)}%</span>
            </div>
            {/* Tooltip arrow */}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900/95 rotate-45 border-r border-b border-gray-700/50" />
          </div>
        )}
      </div>
      
      {showLegend && (
        <div className="flex flex-wrap justify-center gap-2.5 mt-5">
          {data.map((item, i) => (
            <div 
              key={i} 
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-200 hover:bg-gray-50 ${
                hoveredIndex !== null && hoveredIndex !== i ? 'opacity-40' : 'opacity-100'
              } ${hoveredIndex === i ? 'bg-gray-50 shadow-sm ring-1 ring-gray-200' : ''}`}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div className="w-3 h-3 rounded-full shadow-sm ring-2 ring-white" style={{ backgroundColor: item.color }} />
              <span className="text-xs font-medium text-gray-700">{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
