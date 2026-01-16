import { useState, lazy, Suspense } from 'react'
import type { ApexOptions } from 'apexcharts'
import { ChartPeriodDropdown } from './ChartPeriodDropdown'
import type { CashflowDataItem } from './DashboardChartTypes'

// Lazy load ApexCharts for better performance
const ReactApexChart = lazy(() => import('react-apexcharts'))

interface CashflowChartProps {
  data: CashflowDataItem[]
  totalMoneyIn: number
  totalMoneyOut: number
  isLoading?: boolean
}

export const CashflowChart = ({
  data,
  totalMoneyIn,
  totalMoneyOut,
  isLoading
}: CashflowChartProps) => {
  const [chartPeriod, setChartPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily')

  const chartData = data.length > 0 ? data : [
    { label: 'No Data', fullDate: '', moneyIn: 0, moneyOut: 0 }
  ]

  const options: ApexOptions = {
    legend: {
      show: false,
      position: "top",
      horizontalAlign: "left",
    },
    colors: ["#10B981", "#EF4444"], // Money In (green), Money Out (red)
    chart: {
      fontFamily: "Outfit, sans-serif",
      height: 310,
      type: "area",
      toolbar: {
        show: false,
      },
    },
    stroke: {
      curve: "straight",
      width: [totalMoneyIn > 0 ? 2 : 0, totalMoneyOut > 0 ? 2 : 0],
    },
    fill: {
      type: "gradient",
      gradient: {
        opacityFrom: 0.55,
        opacityTo: 0,
      },
    },
    markers: {
      size: 0,
      strokeColors: "#fff",
      strokeWidth: 2,
      hover: {
        size: 6,
      },
    },
    grid: {
      xaxis: {
        lines: {
          show: false,
        },
      },
      yaxis: {
        lines: {
          show: true,
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
    tooltip: {
      enabled: true,
      x: {
        format: "dd MMM yyyy",
      },
    },
    xaxis: {
      type: "category",
      categories: chartData.map(d => d.label),
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      tooltip: {
        enabled: false,
      },
    },
    yaxis: {
      labels: {
        style: {
          fontSize: "12px",
          colors: ["#6B7280"],
        },
      },
      title: {
        text: "",
        style: {
          fontSize: "0px",
        },
      },
    },
  }

  const series = [
    {
      name: "Money In",
      data: chartData.map(d => d.moneyIn),
    },
    {
      name: "Money Out",
      data: chartData.map(d => d.moneyOut),
    },
  ]

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6 hover:shadow-lg transition-shadow duration-300">
      {/* Header with glass morphism effect */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/25">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <div>
            <h3 className="text-base md:text-lg font-bold text-gray-900">Cashflow</h3>
            <span className="text-gray-400 text-xs">(Last 7 Days)</span>
          </div>
        </div>
        <ChartPeriodDropdown value={chartPeriod} onChange={setChartPeriod} />
      </div>

      {/* ApexCharts Area Chart */}
      <div className="max-w-full overflow-x-auto custom-scrollbar">
        <div id="cashflowChart" className="min-w-[1000px]">
          <Suspense fallback={<div className="h-[310px] flex items-center justify-center text-gray-400">Loading chart...</div>}>
            <ReactApexChart options={options} series={series} type="area" height={310} />
          </Suspense>
        </div>
      </div>

      {/* Legend with modern cards */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 pt-5 border-t border-gray-100">
        <div className="flex items-center gap-4 px-5 py-3 bg-emerald-50/50 rounded-xl border border-emerald-100 hover:bg-emerald-50 transition-colors">
          <div className="w-3 h-3 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 ring-4 ring-emerald-500/20"></div>
          <div>
            <span className="text-gray-500 text-xs block">Money In</span>
            <span className="text-emerald-600 font-bold text-base">Rs. {totalMoneyIn.toLocaleString()}</span>
          </div>
        </div>
        <div className="flex items-center gap-4 px-5 py-3 bg-red-50/50 rounded-xl border border-red-100 hover:bg-red-50 transition-colors">
          <div className="w-3 h-3 rounded-full bg-gradient-to-br from-red-400 to-red-600 ring-4 ring-red-500/20"></div>
          <div>
            <span className="text-gray-500 text-xs block">Money Out</span>
            <span className="text-red-600 font-bold text-base">Rs. {totalMoneyOut.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
