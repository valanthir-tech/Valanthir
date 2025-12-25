import { useState } from 'react'

// Pie Chart Component
export const PieChart = ({ 
  data, 
  size = 180,
  showLegend = true,
  title
}: { 
  data: { label: string; value: number; color: string }[]
  size?: number
  showLegend?: boolean
  title?: string
}) => {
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
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-0">
          {segments.map((segment) => (
            <path
              key={segment.index}
              d={segment.path}
              fill={segment.color}
              className="transition-all duration-200 cursor-pointer"
              style={{
                opacity: hoveredIndex === null || hoveredIndex === segment.index ? 1 : 0.5,
                transform: hoveredIndex === segment.index ? 'scale(1.05)' : 'scale(1)',
                transformOrigin: 'center'
              }}
              onMouseEnter={() => setHoveredIndex(segment.index)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
          ))}
          {/* Center hole for donut effect */}
          <circle cx="50" cy="50" r="25" fill="white" />
        </svg>
        
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-gray-900">{total}</span>
          <span className="text-xs text-gray-500">Total</span>
        </div>

        {/* Tooltip */}
        {hoveredIndex !== null && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-900 text-white text-xs rounded-lg px-3 py-2 pointer-events-none z-10 whitespace-nowrap">
            <div className="font-semibold">{segments[hoveredIndex].label}</div>
            <div>{segments[hoveredIndex].value} ({segments[hoveredIndex].percent.toFixed(1)}%)</div>
          </div>
        )}
      </div>
      
      {showLegend && (
        <div className="flex flex-wrap justify-center gap-3 mt-4">
          {data.map((item, i) => (
            <div 
              key={i} 
              className="flex items-center gap-1.5 cursor-pointer"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-xs text-gray-600">{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

