import { useState } from 'react'
import type { HorizontalBarChartDataItem } from './DashboardChartTypes'

interface HorizontalBarChartProps {
  data: HorizontalBarChartDataItem[]
  title?: string
}

export const HorizontalBarChart = ({
  data,
  title
}: HorizontalBarChartProps) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const maxValue = Math.max(...data.map(d => d.value), 1)
  
  return (
    <div>
      {title && <h4 className="text-sm font-semibold text-gray-700 mb-4">{title}</h4>}
      <div className="space-y-4">
        {data.map((item, i) => {
          const percentage = (item.value / maxValue) * 100
          const isHovered = hoveredIndex === i
          
          return (
            <div 
              key={i}
              className="group cursor-pointer"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div className="flex justify-between text-sm mb-2">
                <span className={`font-medium transition-colors duration-200 ${
                  isHovered ? 'text-gray-900' : 'text-gray-700'
                }`}>
                  {item.label}
                </span>
                <span className={`font-bold transition-all duration-200 ${
                  isHovered ? 'text-gray-900 scale-105' : 'text-gray-600'
                }`}>
                  {typeof item.value === 'number' && item.value >= 1000 
                    ? `Rs. ${item.value.toLocaleString()}`
                    : item.value.toLocaleString()
                  }
                </span>
              </div>
              
              {/* Bar container with subtle background */}
              <div className="relative h-3.5 bg-gray-100 rounded-full overflow-hidden">
                {/* Animated fill bar */}
                <div 
                  className="absolute inset-y-0 left-0 rounded-full transition-all duration-500 ease-out"
                  style={{ 
                    width: `${percentage}%`,
                    background: `linear-gradient(90deg, ${item.color}, ${item.color}dd)`,
                    boxShadow: isHovered ? `0 0 12px ${item.color}60` : 'none',
                    transform: isHovered ? 'scaleY(1.1)' : 'scaleY(1)'
                  }}
                >
                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-transparent" />
                  
                  {/* Animated shimmer on hover */}
                  {isHovered && (
                    <div 
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer"
                      style={{
                        animation: 'shimmer 1.5s infinite'
                      }}
                    />
                  )}
                </div>
                
                {/* Percentage indicator on hover */}
                {isHovered && (
                  <div 
                    className="absolute top-1/2 -translate-y-1/2 text-[10px] font-bold text-white px-1.5 transition-all duration-300"
                    style={{ 
                      left: `${Math.min(percentage - 8, 85)}%`,
                      textShadow: '0 1px 2px rgba(0,0,0,0.3)'
                    }}
                  >
                    {Math.round(percentage)}%
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
      
      {/* Add shimmer animation keyframes via style tag */}
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  )
}
