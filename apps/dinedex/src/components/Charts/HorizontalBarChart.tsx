// Horizontal Bar Chart
export const HorizontalBarChart = ({
  data,
  title
}: {
  data: { label: string; value: number; color: string }[]
  title?: string
}) => {
  const maxValue = Math.max(...data.map(d => d.value), 1)
  
  return (
    <div>
      {title && <h4 className="text-sm font-semibold text-gray-700 mb-4">{title}</h4>}
      <div className="space-y-3">
        {data.map((item, i) => (
          <div key={i}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-700 font-medium">{item.label}</span>
              <span className="text-gray-900 font-bold">{item.value.toLocaleString()}</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-500"
                style={{ 
                  width: `${(item.value / maxValue) * 100}%`,
                  backgroundColor: item.color
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

