import { useState, lazy, Suspense } from 'react'
import type { ApexOptions } from 'apexcharts'
import { ChartTab, ChartCard } from './ChartCard'

const ReactApexChart = lazy(() => import('react-apexcharts'))

interface StatisticsChartProps {
  title?: string
  subtitle?: string
  moneyInData: number[]
  moneyOutData: number[]
  categories: string[]
  totalMoneyIn: number
  totalMoneyOut: number
}

export const StatisticsChart = ({
  title = 'Cashflow',
  subtitle = 'Last 7 Days',
  moneyInData,
  moneyOutData,
  categories,
  totalMoneyIn,
  totalMoneyOut
}: StatisticsChartProps) => {
  const [period, setPeriod] = useState('daily')

  const options: ApexOptions = {
    legend: {
      show: false,
      position: 'top',
      horizontalAlign: 'left',
    },
    colors: ['#10B981', '#EF4444'], // Money In (green), Money Out (red)
    chart: {
      fontFamily: 'Outfit, sans-serif',
      height: 310,
      type: 'area',
      toolbar: {
        show: false,
      },
    },
    stroke: {
      curve: 'straight',
      width: [totalMoneyIn > 0 ? 2 : 0, totalMoneyOut > 0 ? 2 : 0],
    },
    fill: {
      type: 'gradient',
      gradient: {
        opacityFrom: 0.55,
        opacityTo: 0,
      },
    },
    markers: {
      size: 0,
      strokeColors: '#fff',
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
      shared: true,
      intersect: false,
      fillSeriesColor: false,
      cssClass: 'cashflow-tooltip',
      style: {
        fontSize: '13px',
        fontFamily: 'Outfit, sans-serif',
      },
      custom: function ({ series, dataPointIndex, w }: any) {
        const date = w.globals.categoryLabels[dataPointIndex] || w.globals.labels[dataPointIndex]
        const moneyIn = series[0]?.[dataPointIndex] ?? 0
        const moneyOut = series[1]?.[dataPointIndex] ?? 0

        return '<div style="background:#fff;border-radius:8px;padding:12px;box-shadow:0 2px 8px rgba(0,0,0,0.12);min-width:140px;">' +
          '<div style="font-weight:600;color:#374151;margin-bottom:8px;font-size:13px;">' + date + '</div>' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">' +
          '<span style="width:8px;height:8px;background:#10B981;border-radius:50%;display:inline-block;"></span>' +
          '<span style="color:#6b7280;font-size:12px;">Money In:</span>' +
          '<span style="color:#10B981;font-weight:600;font-size:13px;">Rs. ' + moneyIn.toLocaleString() + '</span>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:8px;">' +
          '<span style="width:8px;height:8px;background:#EF4444;border-radius:50%;display:inline-block;"></span>' +
          '<span style="color:#6b7280;font-size:12px;">Money Out:</span>' +
          '<span style="color:#EF4444;font-weight:600;font-size:13px;">Rs. ' + moneyOut.toLocaleString() + '</span>' +
          '</div>' +
          '</div>'
      },
    },
    xaxis: {
      type: 'category',
      categories: categories,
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
          fontSize: '12px',
          colors: ['#6B7280'],
        },
      },
      title: {
        text: '',
        style: {
          fontSize: '0px',
        },
      },
    },
  }

  const series = [
    {
      name: 'Money In',
      data: moneyInData,
    },
    {
      name: 'Money Out',
      data: moneyOutData,
    },
  ]

  const tabOptions = [
    { id: 'daily', label: 'Daily' },
    { id: 'weekly', label: 'Weekly' },
    { id: 'monthly', label: 'Monthly' },
  ]

  return (
    <ChartCard
      title={title}
      subtitle={subtitle}
      headerRight={
        <ChartTab options={tabOptions} selected={period} onChange={setPeriod} />
      }
    >
      <div className="max-w-full overflow-x-auto custom-scrollbar">
        <div className="min-w-[1000px] xl:min-w-full">
          <Suspense fallback={<div className="h-[310px] flex items-center justify-center text-gray-400">Loading chart...</div>}>
            <ReactApexChart options={options} series={series} type="area" height={310} />
          </Suspense>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 pt-5 mt-5 border-t border-gray-100">
        <div className="flex items-center gap-3 px-4 py-2.5 bg-emerald-50 rounded-xl">
          <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
          <div>
            <span className="text-gray-500 text-xs block">Money In</span>
            <span className="text-emerald-600 font-bold text-base">Rs. {totalMoneyIn.toLocaleString()}</span>
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-2.5 bg-red-50 rounded-xl">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div>
            <span className="text-gray-500 text-xs block">Money Out</span>
            <span className="text-red-600 font-bold text-base">Rs. {totalMoneyOut.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </ChartCard>
  )
}

export default StatisticsChart
