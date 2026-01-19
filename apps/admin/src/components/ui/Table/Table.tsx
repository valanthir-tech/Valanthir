import { Fragment } from 'react'
import { TableProps, TableSortDirection } from './Table.types'

const sortIcon = (dir?: TableSortDirection) => {
  if (!dir) return (
    <svg className="w-4 h-4 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M8 9l4-4 4 4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 15l-4 4-4-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
  return dir === 'asc' ? (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M8 15l4-4 4 4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M8 9l4 4 4-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const Table = <T,>({
  columns,
  data,
  keyField,
  isLoading,
  emptyMessage = 'No data found',
  className = '',
  rowClassName,
  renderActions,
  onRowClick,
  sortKey,
  sortDirection,
  onSort,
  dense = false
}: TableProps<T>) => {
  const getRowKey = (row: T, index: number) => {
    if (keyField && row && typeof row === 'object' && keyField in row) {
      return String((row as Record<string, unknown>)[String(keyField)])
    }
    return `row-${index}`
  }

  const isSortable = (key: string, sortable?: boolean) => Boolean(onSort && (sortable || sortKey === key))

  const renderCell = (row: T, colKey: string, accessor?: (row: T) => React.ReactNode, field?: keyof T) => {
    if (accessor) return accessor(row)
    if (field && row && typeof row === 'object' && field in row) {
      const value = (row as Record<string, unknown>)[String(field)]
      return value as React.ReactNode
    }
    return null
  }

  const handleSort = (key: string, sortable?: boolean) => {
    if (!onSort || !isSortable(key, sortable)) return
    onSort(key)
  }

  return (
    <div className={`overflow-hidden rounded-2xl border border-gray-100 shadow-sm bg-white ${className}`}>
      <div className="overflow-x-auto">
        <table className={`min-w-full divide-y divide-gray-100 ${dense ? 'text-sm' : 'text-base'}`}>
          <thead className="bg-gray-50/60">
            <tr>
              {columns.map((col) => {
                const active = sortKey === col.key
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-3 text-left font-semibold text-gray-700 whitespace-nowrap ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''}`}
                    style={{ width: col.width }}
                  >
                    <button
                      type="button"
                      className={`flex items-center gap-1 ${col.align === 'right' ? 'justify-end' : col.align === 'center' ? 'justify-center' : 'justify-start'} ${isSortable(col.key, col.sortable) ? 'cursor-pointer select-none' : 'cursor-default'}`}
                      onClick={() => handleSort(col.key, col.sortable)}
                    >
                      <span>{col.header}</span>
                      {isSortable(col.key, col.sortable) && sortIcon(active ? sortDirection : undefined)}
                    </button>
                  </th>
                )
              })}
              {renderActions && <th className="px-4 py-3 text-right font-semibold text-gray-700 whitespace-nowrap">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              <tr>
                <td colSpan={columns.length + (renderActions ? 1 : 0)} className="px-4 py-6 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (renderActions ? 1 : 0)} className="px-4 py-6 text-center text-gray-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, index) => (
                <Fragment key={getRowKey(row, index)}>
                  <tr
                    className={`hover:bg-gray-50 transition-colors ${onRowClick ? 'cursor-pointer' : ''} ${rowClassName ? rowClassName(row, index) : ''}`}
                    onClick={() => onRowClick?.(row)}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 ${dense ? 'py-2.5' : 'py-3.5'} text-gray-800 whitespace-nowrap ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''}`}
                        style={{ width: col.width }}
                      >
                        {renderCell(row, col.key, col.accessor, col.field)}
                      </td>
                    ))}
                    {renderActions && (
                      <td className={`px-4 ${dense ? 'py-2.5' : 'py-3.5'} text-right whitespace-nowrap`}>
                        {renderActions(row)}
                      </td>
                    )}
                  </tr>
                </Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Table
