// ============================================================================
// DASHBOARD CHART TYPES
// ============================================================================

export interface PieChartDataItem {
  label: string
  value: number
  color: string
}

export interface BarChartDataItem {
  label: string
  value: number
}

export interface HorizontalBarChartDataItem {
  label: string
  value: number
  color: string
}

export interface LineChartDataItem {
  label: string
  value: number
}

export interface CashflowDataItem {
  label: string
  fullDate: string
  moneyIn: number
  moneyOut: number
}
