import { PaginationProps } from './Pagination.types'

const Pagination = ({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50],
  className = ''
}: PaginationProps) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(total, page * pageSize)

  const goTo = (target: number) => {
    const next = Math.min(totalPages, Math.max(1, target))
    if (next !== page) onPageChange(next)
  }

  const canPrev = page > 1
  const canNext = page < totalPages

  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <div className="text-sm text-gray-600">
        Showing <span className="font-semibold text-gray-900">{start}-{end}</span> of {total}
      </div>

      <div className="flex items-center gap-3">
        {onPageSizeChange && (
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>{size} / page</option>
            ))}
          </select>
        )}

        <div className="flex items-center gap-1">
          <button
            onClick={() => goTo(page - 1)}
            disabled={!canPrev}
            className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Prev
          </button>
          <div className="px-3 py-2 text-sm text-gray-700">
            {page} / {totalPages}
          </div>
          <button
            onClick={() => goTo(page + 1)}
            disabled={!canNext}
            className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}

export default Pagination
