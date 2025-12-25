interface SparklineChartProps {
  data: number[]
  color?: string
  height?: number
}

export const SparklineChart = ({
  data,
  color = '#10b981',
  height = 40
}: SparklineChartProps) => {
  // Handle empty or single item arrays
  if (!data || data.length === 0) {
    return <svg viewBox="0 0 100 100" className="w-full" style={{ height }} preserveAspectRatio="none" />
  }
  
  const max = Math.max(...data, 1)
  const min = Math.min(...data, 0)
  const range = max - min || 1
  const dataPoints = data.length > 1 ? data.length - 1 : 1
  
  // Create smooth curve using cardinal spline interpolation
  const points = data.map((v, i) => {
    const x = (i / dataPoints) * 100
    const y = 100 - ((v - min) / range) * 80 - 10
    // Ensure values are valid numbers
    const safeX = isNaN(x) || !isFinite(x) ? 0 : x
    const safeY = isNaN(y) || !isFinite(y) ? 50 : y
    return { x: safeX, y: safeY }
  })
  
  // Create smooth curve path
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x},${p.y}`).join(' ')
  
  // Create area path for gradient fill
  const areaPath = `${linePath} L ${points[points.length - 1].x},95 L ${points[0].x},95 Z`
  
  // Generate unique ID for gradient
  const gradientId = `sparkline-gradient-${Math.random().toString(36).substr(2, 9)}`

  return (
    <svg viewBox="0 0 100 100" className="w-full" style={{ height }} preserveAspectRatio="none">
      <defs>
        {/* Vertical gradient for area fill */}
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      
      {/* Area fill with gradient */}
      <path
        d={areaPath}
        fill={`url(#${gradientId})`}
        className="transition-all duration-300"
      />
      
      {/* Line with glow effect */}
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          filter: `drop-shadow(0 1px 2px ${color}40)`
        }}
      />
      
      {/* End point indicator */}
      <circle
        cx={points[points.length - 1].x}
        cy={points[points.length - 1].y}
        r="3"
        fill={color}
        className="animate-pulse"
        style={{
          filter: `drop-shadow(0 0 3px ${color}80)`
        }}
      />
    </svg>
  )
}
