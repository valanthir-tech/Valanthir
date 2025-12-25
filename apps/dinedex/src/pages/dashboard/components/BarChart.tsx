import { useState } from 'react'
import type { BarChartDataItem } from './DashboardChartTypes'

interface BarChartProps {
  data: BarChartDataItem[]
  title?: string
  height?: number
  barColor?: string
}

export const BarChart = ({ 
  data, 
  title,
  height = 200,
  barColor = '#f97316'
}: BarChartProps) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const maxValue = Math.max(...data.map(d => d.value), 1)
  
  // Generate gradient colors based on barColor
  const lighterColor = barColor + '40' // 25% opacity for gradient
  
  return (
    <div>
      {title && <h4 className="text-sm font-semibold text-gray-700 mb-4">{title}</h4>}
      <div className="relative" style={{ height }}>
        {/* Background grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="border-b border-dashed border-gray-100 w-full" />
          ))}
        </div>
        
        <div className="absolute inset-0 flex items-end justify-between gap-2 md:gap-3 px-1">
          {data.map((item, i) => {
            const heightPercent = (item.value / maxValue) * 100
            const isHovered = hoveredIndex === i
            
            return (
              <div 
                key={i} 
                className="flex-1 flex flex-col items-center group"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <div className="relative w-full flex justify-center mb-2">
                  {/* Bar with gradient and glow */}
                  <div 
                    className="w-full max-w-[48px] rounded-xl transition-all duration-300 ease-out cursor-pointer relative overflow-hidden"
                    style={{ 
                      height: `${Math.max(heightPercent, 3)}%`,
                      minHeight: '8px',
                      transform: isHovered ? 'scaleY(1.02)' : 'scaleY(1)',
                      transformOrigin: 'bottom'
                    }}
                  >
                    {/* Gradient background */}
                    <div 
                      className="absolute inset-0 transition-all duration-300"
                      style={{
                        background: `linear-gradient(to top, ${barColor}, ${isHovered ? barColor : barColor}dd)`,
                        boxShadow: isHovered ? `0 -8px 24px ${barColor}40` : 'none'
                      }}
                    />
                    {/* Shine effect */}
                    <div 
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-opacity duration-300"
                      style={{ opacity: isHovered ? 1 : 0 }}
                    />
                    {/* Top highlight */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-b from-white/30 to-transparent rounded-t-xl" />
                  </div>
                  
                  {/* Modern Tooltip */}
                  {isHovered && (
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-gray-900/95 backdrop-blur-sm text-white text-xs rounded-xl px-3 py-2 whitespace-nowrap shadow-xl z-20 border border-gray-700/50">
                      <div className="font-bold text-sm">{item.value.toLocaleString()}</div>
                      <div className="text-gray-400 text-[10px]">{item.label}</div>
                      {/* Arrow */}
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900/95 rotate-45 border-r border-b border-gray-700/50" />
                    </div>
                  )}
                </div>
                
                {/* Label */}
                <span className={`text-[10px] md:text-xs text-center truncate w-full transition-all duration-200 ${
                  isHovered ? 'text-gray-900 font-semibold' : 'text-gray-500 font-medium'
                }`}>
                  {item.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
