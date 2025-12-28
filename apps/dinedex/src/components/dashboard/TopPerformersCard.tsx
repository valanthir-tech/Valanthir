interface Staff {
  id: string
  name?: string
  display_name?: string
  ordersServed?: number
  totalSales?: number
}

interface TopPerformersCardProps {
  staff: Staff[]
  title?: string
}

export const TopPerformersCard = ({ 
  staff, 
  title = 'Top Performers' 
}: TopPerformersCardProps) => {
  const getMedalEmoji = (index: number) => {
    if (index === 0) return '🥇'
    if (index === 1) return '🥈'
    if (index === 2) return '🥉'
    return (index + 1).toString()
  }

  const getMedalBg = (index: number) => {
    if (index === 0) return 'bg-gradient-to-br from-yellow-400 to-amber-500'
    if (index === 1) return 'bg-gradient-to-br from-gray-300 to-gray-400'
    if (index === 2) return 'bg-gradient-to-br from-orange-400 to-orange-500'
    return 'bg-gray-200'
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
        </div>
      </div>
      <div className="p-4 space-y-2">
        {staff.map((person, index) => (
          <div 
            key={person.id} 
            className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
          >
            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-white shadow-lg transition-transform group-hover:scale-110 ${getMedalBg(index)}`}>
              {getMedalEmoji(index)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-gray-900 text-sm truncate">
                {person.name || person.display_name || 'Staff'}
              </div>
              <div className="text-xs text-gray-500">
                {person.ordersServed || 0} orders served
              </div>
            </div>
            <div className="text-sm font-bold text-orange-600">
              Rs. {(person.totalSales || 0).toLocaleString()}
            </div>
          </div>
        ))}
        {staff.length === 0 && (
          <div className="py-4 text-center text-gray-500 text-sm">
            No staff data available
          </div>
        )}
      </div>
    </div>
  )
}

export default TopPerformersCard
