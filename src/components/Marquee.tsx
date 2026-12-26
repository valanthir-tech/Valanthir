import React from 'react'

export interface MarqueeItem {
  name: string
  subtitle?: string
  outline?: boolean
}

interface MarqueeProps {
  items: MarqueeItem[]
  reverse?: boolean
  speed?: 'normal' | 'slow' | 'fast'
  className?: string
  gap?: string
}

const Marquee: React.FC<MarqueeProps> = ({
  items,
  reverse = false,
  speed = 'normal',
  className = '',
  gap = 'gap-8 md:gap-12',
}) => {
  const animClass = reverse
    ? 'animate-marquee-reverse'
    : speed === 'slow'
    ? 'animate-marquee-slow'
    : speed === 'fast'
    ? 'animate-marquee-fast'
    : 'animate-marquee'

  const renderTrack = (keyPrefix: string, isHidden: boolean) => (
    <div
      className={`flex shrink-0 items-center ${gap} pr-8 md:pr-12`}
      aria-hidden={isHidden || undefined}
    >
      {items.map((item, index) => (
        <span
          key={`${keyPrefix}-${index}`}
          className="inline-flex items-center gap-3 md:gap-5 whitespace-nowrap select-none group"
        >
          <span
            className={`text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-bold uppercase tracking-tighter font-display leading-none transition-opacity duration-300 ${
              item.outline
                ? 'text-outline opacity-80 group-hover:opacity-100'
                : 'text-white opacity-95'
            }`}
          >
            {item.name}
          </span>
          {item.subtitle && (
            <span className="text-[11px] md:text-xs text-white/75 uppercase tracking-wider font-mono font-normal hidden sm:inline-flex items-center border border-white/20 bg-white/[0.04] px-3 py-1 rounded-full leading-none">
              {item.subtitle}
            </span>
          )}
        </span>
      ))}
    </div>
  )

  return (
    <div className={`overflow-hidden select-none pointer-events-auto ${className}`}>
      <div className={`flex ${animClass} w-max`}>
        {renderTrack('primary', false)}
        {renderTrack('clone', true)}
      </div>
    </div>
  )
}

export default Marquee
