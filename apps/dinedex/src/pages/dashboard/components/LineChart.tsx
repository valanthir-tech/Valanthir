import { useState } from 'react'
import type { LineChartDataItem } from './DashboardChartTypes'

interface LineChartProps {
  data: LineChartDataItem[]
  title?: string
  height?: number
  lineColor?: string
  showArea?: boolean
}

export const LineChart = ({
  data,
  title,
  height = 200,
  lineColor = '#f97316',
  showArea = true
}: LineChartProps) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  
  // Handle empty data
  if (!data || data.length === 0) {
    return (
      <div>
        {title && <h4 className="text-sm font-semibold text-gray-700 mb-4">{title}</h4>}
        <div className="relative flex items-center justify-center text-gray-400" style={{ height: height + 30 }}>
          No data available
        </div>
      </div>
    )
  }
  
  const maxValue = Math.max(...data.map(d => d.value), 1)
  const minValue = Math.min(...data.map(d => d.value), 0)
  const range = maxValue - minValue || 1
  const dataPoints = data.length > 1 ? data.length - 1 : 1
  
  // Chart area padding: leave space for labels
  const chartPadding = { top: 10, bottom: 10, left: 5, right: 5 }
  
  const points = data.map((d, i) => {
    const x = chartPadding.left + (i / dataPoints) * (100 - chartPadding.left - chartPadding.right)
    const y = chartPadding.top + (1 - (d.value - minValue) / range) * (100 - chartPadding.top - chartPadding.bottom - 15)
    // Ensure values are valid numbers
    const safeX = isNaN(x) || !isFinite(x) ? chartPadding.left : x
    const safeY = isNaN(y) || !isFinite(y) ? 50 : y
    return { x: safeX, y: safeY, ...d }
  })
  
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaD = `${pathD} L ${points[points.length - 1].x} ${100 - chartPadding.bottom - 15} L ${points[0].x} ${100 - chartPadding.bottom - 15} Z`

  return (
    <div>
      {title && <h4 className="text-sm font-semibold text-gray-700 mb-4">{title}</h4>}
      <div className="relative" style={{ height: height + 30 }}>
        {/* Chart SVG */}
        <svg viewBox="0 0 100 100" className="w-full" style={{ height }} preserveAspectRatio="none">
          {/* Grid lines */}
          {[20, 40, 60, 80].map(y => (
            <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="#f3f4f6" strokeWidth="0.5" />
          ))}
          
          {/* Area fill */}
          {showArea && (
            <path d={areaD} fill={`${lineColor}15`} />
          )}
          
          {/* Line */}
          <path d={pathD} fill="none" stroke={lineColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          
          {/* Points */}
          {points.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={hoveredIndex === i ? 5 : 3}
              fill="white"
              stroke={lineColor}
              strokeWidth="2.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
          ))}
        </svg>
        
        {/* X-axis labels - separate div below SVG */}
        <div className="flex justify-between px-2 mt-2">
          {data.map((d, i) => (
            <span key={i} className="text-xs text-gray-500 font-medium">{d.label}</span>
          ))}
        </div>
        
        {/* Tooltip */}
        {hoveredIndex !== null && (
          <div 
            className="absolute bg-gray-900 text-white text-xs rounded-lg px-3 py-2 pointer-events-none z-10 shadow-lg"
            style={{
              left: `${points[hoveredIndex].x}%`,
              top: `${(points[hoveredIndex].y / 100) * height}px`,
              transform: 'translate(-50%, -130%)'
            }}
          >
            <div className="font-semibold">{data[hoveredIndex].label}</div>
            <div>{data[hoveredIndex].value.toLocaleString()}</div>
          </div>
        )}
      </div>
    </div>
  )
}
