import { ReactNode } from 'react'

interface SkeletonProps {
  className?: string
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded'
  width?: string | number
  height?: string | number
  animation?: 'pulse' | 'wave' | 'none'
}

/**
 * Skeleton loading placeholder component
 * Used for loading states to improve perceived performance
 */
export const Skeleton = ({
  className = '',
  variant = 'text',
  width,
  height,
  animation = 'pulse'
}: SkeletonProps) => {
  const baseClasses = 'bg-gray-200'
  
  const animationClasses = {
    pulse: 'animate-pulse',
    wave: 'animate-shimmer bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%]',
    none: ''
  }
  
  const variantClasses = {
    text: 'rounded h-4',
    circular: 'rounded-full',
    rectangular: '',
    rounded: 'rounded-lg'
  }
  
  const style: React.CSSProperties = {
    width: width ?? (variant === 'circular' ? height : '100%'),
    height: height ?? (variant === 'text' ? '1rem' : undefined)
  }
  
  return (
    <div 
      className={`${baseClasses} ${animationClasses[animation]} ${variantClasses[variant]} ${className}`}
      style={style}
      role="status"
      aria-label="Loading..."
    />
  )
}

/**
 * Skeleton for a card component
 */
export const CardSkeleton = ({ className = '' }: { className?: string }) => (
  <div className={`bg-white rounded-2xl border border-gray-100 p-6 ${className}`}>
    <div className="flex items-center gap-4 mb-4">
      <Skeleton variant="circular" width={48} height={48} />
      <div className="flex-1">
        <Skeleton variant="text" width="60%" height={20} className="mb-2" />
        <Skeleton variant="text" width="40%" height={14} />
      </div>
    </div>
    <Skeleton variant="text" width="100%" height={16} className="mb-2" />
    <Skeleton variant="text" width="80%" height={16} />
  </div>
)

/**
 * Skeleton for a table row
 */
export const TableRowSkeleton = ({ columns = 5 }: { columns?: number }) => (
  <tr className="border-b border-gray-100">
    {Array.from({ length: columns }).map((_, i) => (
      <td key={i} className="px-4 py-4">
        <Skeleton variant="text" width={i === 0 ? '70%' : '50%'} />
      </td>
    ))}
  </tr>
)

/**
 * Skeleton for stats card
 */
export const StatsSkeleton = ({ className = '' }: { className?: string }) => (
  <div className={`bg-white rounded-2xl border border-gray-100 p-6 ${className}`}>
    <div className="flex items-center justify-between mb-4">
      <Skeleton variant="circular" width={40} height={40} />
      <Skeleton variant="rounded" width={60} height={24} />
    </div>
    <Skeleton variant="text" width="40%" height={32} className="mb-2" />
    <Skeleton variant="text" width="60%" height={14} />
  </div>
)

/**
 * Skeleton for list item
 */
export const ListItemSkeleton = ({ className = '' }: { className?: string }) => (
  <div className={`flex items-center gap-4 p-4 ${className}`}>
    <Skeleton variant="circular" width={40} height={40} />
    <div className="flex-1">
      <Skeleton variant="text" width="70%" height={16} className="mb-1" />
      <Skeleton variant="text" width="50%" height={12} />
    </div>
    <Skeleton variant="rounded" width={80} height={32} />
  </div>
)

/**
 * Skeleton wrapper for multiple skeletons
 */
export const SkeletonGroup = ({
  count = 3,
  children,
  className = ''
}: {
  count?: number
  children: ReactNode
  className?: string
}) => (
  <div className={className}>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i}>{children}</div>
    ))}
  </div>
)

/**
 * Dashboard skeleton loader
 */
export const DashboardSkeleton = () => (
  <div className="p-6 space-y-6">
    {/* Stats row */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsSkeleton />
      <StatsSkeleton />
      <StatsSkeleton />
      <StatsSkeleton />
    </div>
    
    {/* Content grid */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <CardSkeleton className="h-64" />
      <CardSkeleton className="h-64" />
    </div>
    
    {/* Table */}
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100">
        <Skeleton variant="text" width={200} height={24} />
      </div>
      <table className="w-full">
        <tbody>
          <TableRowSkeleton />
          <TableRowSkeleton />
          <TableRowSkeleton />
          <TableRowSkeleton />
          <TableRowSkeleton />
        </tbody>
      </table>
    </div>
  </div>
)

export default Skeleton
