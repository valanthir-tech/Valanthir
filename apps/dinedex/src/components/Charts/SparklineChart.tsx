// Mini Sparkline Chart
export const SparklineChart = ({
  data,
  color = '#10b981',
  height = 40
}: {
  data: number[]
  color?: string
  height?: number
}) => {
  // Handle empty or single item arrays
  if (!data || data.length === 0) {
    return <svg viewBox="0 0 100 100" className="w-full" style={{ height }} preserveAspectRatio="none" />
  }
  
  const max = Math.max(...data, 1)
  const min = Math.min(...data, 0)
  const range = max - min || 1
  const dataPoints = data.length > 1 ? data.length - 1 : 1
  
  const points = data.map((v, i) => {
    const x = (i / dataPoints) * 100
    const y = 100 - ((v - min) / range) * 80 - 10
    // Ensure values are valid numbers
    const safeX = isNaN(x) || !isFinite(x) ? 0 : x
    const safeY = isNaN(y) || !isFinite(y) ? 50 : y
    return `${safeX},${safeY}`
  }).join(' ')

  return (
    <svg viewBox="0 0 100 100" className="w-full" style={{ height }} preserveAspectRatio="none">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

