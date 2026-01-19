import { ReactNode } from 'react'

export type TableAlign = 'left' | 'center' | 'right'
export type TableSortDirection = 'asc' | 'desc'

export interface TableColumn<T> {
  key: string
  header: string
  field?: keyof T
  accessor?: (row: T) => ReactNode
  align?: TableAlign
  width?: string
  sortable?: boolean
}

export interface TableProps<T> {
  columns: TableColumn<T>[]
  data: T[]
  keyField?: keyof T
  isLoading?: boolean
  emptyMessage?: string
  className?: string
  rowClassName?: (row: T, index: number) => string
  renderActions?: (row: T) => ReactNode
  onRowClick?: (row: T) => void
  sortKey?: string
  sortDirection?: TableSortDirection
  onSort?: (key: string) => void
  dense?: boolean
}
