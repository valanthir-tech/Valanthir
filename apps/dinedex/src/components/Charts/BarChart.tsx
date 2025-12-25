import { useState } from 'react'

// Bar Chart Component
export const BarChart = ({ 
  data, 
  title,
  height = 200,
  barColor = '#f97316'
}: { 
  data: { label: string; value: number }[]
  title?: string
  height?: number
  barColor?: string
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const maxValue = Math.max(...data.map(d => d.value), 1)
  
  return (
    <div>
      {title && <h4 className="text-sm font-semibold text-gray-700 mb-4">{title}</h4>}
      <div className="relative" style={{ height }}>
        <div className="absolute inset-0 flex items-end justify-between gap-2 px-2">
          {data.map((item, i) => {
            const heightPercent = (item.value / maxValue) * 100
            return (
              <div 
                key={i} 
                className="flex-1 flex flex-col items-center"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <div className="relative w-full flex justify-center mb-2">
                  <div 
                    className="w-full max-w-[40px] rounded-t-lg transition-all duration-300 cursor-pointer"
                    style={{ 
                      height: `${Math.max(heightPercent, 2)}%`,
                      backgroundColor: hoveredIndex === i ? '#ea580c' : barColor,
                      minHeight: '4px'
                    }}
                  />
                  {hoveredIndex === i && (
                    <div className="absolute -top-8 bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                      {item.value.toLocaleString()}
                    </div>
                  )}
                </div>
                <span className="text-[10px] md:text-xs text-gray-500 text-center truncate w-full">{item.label}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

