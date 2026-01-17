import { ReactNode } from 'react'

interface Tab {
  id: string
  label: string
  icon?: ReactNode
  badge?: string | number
}

interface TabGroupProps {
  tabs: Tab[]
  activeTab: string
  onTabChange?: (tabId: string) => void
  onChange?: (tabId: string) => void
  variant?: 'default' | 'pills'
  theme?: 'orange' | 'blue'
  className?: string
}

const TabGroup = ({
  tabs,
  activeTab,
  onTabChange,
  onChange,
  variant = 'pills',
  theme = 'orange',
  className = ''
}: TabGroupProps) => {
  const handleTabChange = onChange || onTabChange || (() => {})
  const themeColors = {
    orange: {
      active: 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 hover:shadow-lg hover:shadow-orange-500/30',
      inactive: 'bg-white border-2 border-gray-200 text-gray-700 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50'
    },
    blue: {
      active: 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 hover:shadow-lg hover:shadow-blue-500/30',
      inactive: 'bg-white border-2 border-gray-200 text-gray-700 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50'
    }
  }

  const colors = themeColors[theme]

  return (
    <div className={`-mx-4 px-4 overflow-x-auto scrollbar-hide ${className}`}>
      <div className="flex items-center gap-2 py-3 sm:py-4" style={{ scrollSnapType: 'x mandatory' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            style={{ scrollSnapAlign: 'start' }}
            className={`
              px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 md:py-3 rounded-full font-semibold text-xs sm:text-sm 
              transition-all duration-200 whitespace-nowrap flex items-center gap-1.5 sm:gap-2
              active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500
              touch-manipulation min-h-[40px] sm:min-h-[44px]
              flex-shrink-0
              ${activeTab === tab.id ? colors.active : colors.inactive}
            `}
          >
            {tab.icon && (
              <span className="w-4 h-4">{tab.icon}</span>
            )}
            <span>{tab.label}</span>
            {tab.badge !== undefined && tab.badge !== null && tab.badge !== 0 && (
              <span className={`
                px-1.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold min-w-[18px] text-center
                ${activeTab === tab.id 
                  ? 'bg-white/20 text-white' 
                  : 'bg-orange-100 text-orange-700'}
              `}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

export default TabGroup
