import { useMemo, useState } from 'react'
import { AvatarProps } from './Avatar.types'

const palette = ['#FEF08A', '#C7D2FE', '#BBF7D0', '#FDE68A', '#BFDBFE', '#FBCFE8', '#FCA5A5', '#A5F3FC', '#E9D5FF']

const sizes = {
  xs: 'h-8 w-8 text-xs',
  sm: 'h-10 w-10 text-sm',
  md: 'h-12 w-12 text-base',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-16 w-16 text-xl'
}

const statusColors = {
  online: 'bg-green-500',
  offline: 'bg-gray-300',
  busy: 'bg-red-500',
  away: 'bg-yellow-400'
}

const Avatar = ({
  src,
  alt,
  name,
  size = 'md',
  shape = 'circle',
  status,
  className = '',
  iconFallback
}: AvatarProps) => {
  const [error, setError] = useState(false)
  const initials = useMemo(() => {
    if (!name) return ''
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('')
  }, [name])

  const bgColor = useMemo(() => {
    if (!name) return palette[0]
    const code = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    return palette[code % palette.length]
  }, [name])

  const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-xl'

  return (
    <div className={`relative inline-flex ${sizes[size]} ${shapeClass} overflow-hidden bg-gray-100 text-gray-700 ${className}`.trim()} style={{ backgroundColor: !src || error ? bgColor : undefined }}>
      {src && !error ? (
        <img
          src={src}
          alt={alt || name || 'Avatar'}
          className={`h-full w-full object-cover ${shapeClass}`}
          onError={() => setError(true)}
        />
      ) : initials ? (
        <span className="m-auto font-semibold">{initials}</span>
      ) : (
        <span className="m-auto text-lg text-gray-500">
          {iconFallback || (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="8" r="4" />
              <path d="M6 20c0-3.314 2.686-6 6-6s6 2.686 6 6" />
            </svg>
          )}
        </span>
      )}

      {status && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-white ${statusColors[status]}`}
          aria-label={`Status: ${status}`}
        />
      )}
    </div>
  )}

export default Avatar
