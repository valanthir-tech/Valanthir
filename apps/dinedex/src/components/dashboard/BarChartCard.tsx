import { useState, lazy, Suspense } from 'react'
import type { ApexOptions } from 'apexcharts'
import { ChartTab, ChartCard, Dropdown, DropdownItem, MoreDotsIcon } from './ChartCard'

const ReactApexChart = lazy(() => import('react-apexcharts'))

interface BarChartCardProps {
  title: string
  subtitle?: string
  data: number[]
  categories: string[]
  color?: string
  height?: number
  showDropdown?: boolean
  showTabs?: boolean
}

export const BarChartCard = ({
  title,
  subtitle,
  data,
  categories,
  color = '#f97316', // Orange
  height = 180,
  showDropdown = false,
  showTabs = false
}: BarChartCardProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [period, setPeriod] = useState('daily')

  const options: ApexOptions = {
    colors: [color],
    chart: {
      fontFamily: 'Outfit, sans-serif',
      type: 'bar',
      height: height,
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '50%',
        borderRadius: 6,
        borderRadiusApplication: 'end',
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 2,
      colors: ['transparent'],
    },
    xaxis: {
      categories: categories,
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      labels: {
        style: {
          fontSize: '12px',
          colors: '#6B7280',
        },
      },
    },
    yaxis: {
      labels: {
        style: {
          fontSize: '12px',
          colors: ['#6B7280'],
        },
      },
    },
    fill: {
      opacity: 1,
    },
    grid: {
      borderColor: '#E5E7EB',
      strokeDashArray: 4,
      yaxis: {
        lines: {
          show: true,
        },
      },
      xaxis: {
        lines: {
          show: false,
        },
      },
    },
    tooltip: {
      y: {
        formatter: function (val) {
          return val.toString()
        },
      },
    },
  }

  const series = [
    {
      name: title,
      data: data,
    },
  ]

  const tabOptions = [
    { id: 'daily', label: 'Daily' },
    { id: 'weekly', label: 'Weekly' },
    { id: 'monthly', label: 'Monthly' },
  ]

  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-5 pb-5 pt-5 sm:px-6 sm:pt-6">
      <div className="flex flex-col gap-5 mb-6 sm:flex-row sm:justify-between">
        <div className="w-full">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          {subtitle && (
            <p className="mt-1 text-gray-500 text-sm">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          {showTabs && (
            <ChartTab options={tabOptions} selected={period} onChange={setPeriod} />
          )}
          {showDropdown && (
            <div className="relative">
              <button 
                className="text-gray-400 hover:text-gray-700 transition-colors"
                onClick={() => setIsOpen(!isOpen)}
              >
                <MoreDotsIcon />
              </button>
              <Dropdown isOpen={isOpen} onClose={() => setIsOpen(false)} className="w-40 p-2">
                <DropdownItem onClick={() => setIsOpen(false)}>View Details</DropdownItem>
                <DropdownItem onClick={() => setIsOpen(false)}>Download</DropdownItem>
              </Dropdown>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-full overflow-x-auto custom-scrollbar">
        <div className="min-w-[600px] xl:min-w-full">
          <Suspense fallback={<div className="flex items-center justify-center text-gray-400" style={{ height }}>Loading chart...</div>}>
            <ReactApexChart options={options} series={series} type="bar" height={height} />
          </Suspense>
        </div>
      </div>
    </div>
  )
}

export default BarChartCard
