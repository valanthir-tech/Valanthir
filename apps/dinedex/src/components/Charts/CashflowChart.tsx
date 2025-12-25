import { useState } from 'react'
import { ChartPeriodDropdown } from './ChartPeriodDropdown'

// Cashflow Chart Component
export const CashflowChart = ({ 
  data,
  totalMoneyIn,
  totalMoneyOut,
  isLoading 
}: { 
  data: { label: string; fullDate: string; moneyIn: number; moneyOut: number }[]
  totalMoneyIn: number
  totalMoneyOut: number
  isLoading?: boolean
}) => {
  const [chartPeriod, setChartPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily')
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  
  const chartData = data.length > 0 ? data : [
    { label: 'No Data', fullDate: '', moneyIn: 0, moneyOut: 0 }
  ]
  const maxValue = Math.max(...chartData.map(d => Math.max(d.moneyIn, d.moneyOut)), 4)

  // Y-axis labels
  const yAxisLabels = [4, 3, 2, 1, 0]

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <h3 className="text-base md:text-lg font-bold text-gray-900">Cashflow</h3>
          <span className="text-gray-400 text-xs md:text-sm">(Last 7 Days)</span>
        </div>
        <ChartPeriodDropdown value={chartPeriod} onChange={setChartPeriod} />
      </div>

      {/* Chart Area */}
      <div className="relative h-40 sm:h-48 md:h-56 mb-4">
        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 bottom-6 w-6 md:w-8 flex flex-col justify-between text-[10px] md:text-xs text-gray-400">
          {yAxisLabels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        {/* Grid lines */}
        <div className="absolute left-8 md:left-10 right-0 top-0 bottom-6">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="absolute w-full border-t border-dashed border-gray-200"
              style={{ top: `${i * 25}%` }}
            />
          ))}
        </div>

        {/* Chart points and lines */}
        <div className="absolute left-8 md:left-10 right-0 top-0 bottom-6">
          {/* Money In Line */}
          <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
            <polyline
              fill="none"
              stroke="#10B981"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={chartData.map((d, i) => {
                const dataPoints = chartData.length > 1 ? chartData.length - 1 : 1
                const safeMaxValue = maxValue || 1
                const x = (i / dataPoints) * 100
                const y = 100 - (d.moneyIn / safeMaxValue) * 100
                const safeX = isNaN(x) || !isFinite(x) ? 0 : x
                const safeY = isNaN(y) || !isFinite(y) ? 50 : Math.max(0, Math.min(100, y))
                return `${safeX},${safeY}`
              }).join(' ')}
            />
          </svg>
          
          {/* Money Out Line */}
          <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
            <polyline
              fill="none"
              stroke="#EF4444"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={chartData.map((d, i) => {
                const dataPoints = chartData.length > 1 ? chartData.length - 1 : 1
                const safeMaxValue = maxValue || 1
                const x = (i / dataPoints) * 100
                const y = 100 - (d.moneyOut / safeMaxValue) * 100
                const safeX = isNaN(x) || !isFinite(x) ? 0 : x
                const safeY = isNaN(y) || !isFinite(y) ? 50 : Math.max(0, Math.min(100, y))
                return `${safeX},${safeY}`
              }).join(' ')}
            />
          </svg>

          {/* Interactive points */}
          {chartData.map((data, index) => {
            const dataPoints = chartData.length > 1 ? chartData.length - 1 : 1
            const safeMaxValue = maxValue || 1
            const xPercent = (index / dataPoints) * 100
            const yInPercent = 100 - (data.moneyIn / safeMaxValue) * 100
            const yOutPercent = 100 - (data.moneyOut / safeMaxValue) * 100
            
            // Ensure values are valid
            const safeX = isNaN(xPercent) || !isFinite(xPercent) ? 0 : xPercent
            const safeYIn = isNaN(yInPercent) || !isFinite(yInPercent) ? 50 : Math.max(0, Math.min(100, yInPercent))
            const safeYOut = isNaN(yOutPercent) || !isFinite(yOutPercent) ? 50 : Math.max(0, Math.min(100, yOutPercent))
            
            return (
              <div
                key={index}
                className="absolute top-0 bottom-0 cursor-pointer"
                style={{ 
                  left: `${safeX}%`, 
                  width: `${100 / chartData.length}%`,
                  transform: 'translateX(-50%)'
                }}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {/* Vertical hover line */}
                {hoveredIndex === index && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-gray-300" />
                )}
                
                {/* Money In point */}
                <div 
                  className={`absolute left-1/2 -translate-x-1/2 w-2 h-2 md:w-3 md:h-3 bg-emerald-500 rounded-full border-2 border-white shadow transition-transform ${hoveredIndex === index ? 'scale-150' : ''}`}
                  style={{ top: `${safeYIn}%`, transform: 'translate(-50%, -50%)' }}
                />
                
                {/* Money Out point */}
                <div 
                  className={`absolute left-1/2 -translate-x-1/2 w-2 h-2 md:w-3 md:h-3 bg-red-500 rounded-full border-2 border-white shadow transition-transform ${hoveredIndex === index ? 'scale-150' : ''}`}
                  style={{ top: `${safeYOut}%`, transform: 'translate(-50%, -50%)' }}
                />

                {/* Tooltip */}
                {hoveredIndex === index && (
                  <div 
                    className="absolute z-20 bg-white rounded-lg shadow-lg border border-gray-200 p-3 whitespace-nowrap pointer-events-none"
                    style={{ 
                      bottom: '100%',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      marginBottom: '8px'
                    }}
                  >
                    <div className="text-sm font-bold text-gray-900 mb-2">{data.label}</div>
                    <div className="flex items-center gap-2 text-xs mb-1">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                      <span className="text-gray-600">Money In</span>
                      <span className="text-gray-900 font-bold">Rs. {data.moneyIn.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                      <span className="text-gray-600">Money Out</span>
                      <span className="text-gray-900 font-bold">Rs. {data.moneyOut.toLocaleString()}</span>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* X-axis labels */}
        <div className="absolute left-8 md:left-10 right-0 bottom-0 flex justify-between">
          {chartData.map((data, index) => (
            <div key={index} className="text-center text-[10px] md:text-xs text-gray-400" style={{ width: `${100 / chartData.length}%` }}>
              {data.label}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 pt-4 border-t border-gray-100">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
            <span className="text-gray-500 text-xs md:text-sm">Total Money In</span>
          </div>
          <span className="text-emerald-500 font-bold text-sm md:text-base">Rs. {totalMoneyIn.toLocaleString()}</span>
        </div>
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 bg-red-500 rounded-full"></span>
            <span className="text-gray-500 text-xs md:text-sm">Total Money Out</span>
          </div>
          <span className="text-red-500 font-bold text-sm md:text-base">Rs. {totalMoneyOut.toLocaleString()}</span>
        </div>
      </div>
    </div>
  )
}
