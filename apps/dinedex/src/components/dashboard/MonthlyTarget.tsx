import { useState, lazy, Suspense } from 'react'
import type { ApexOptions } from 'apexcharts'
import { Dropdown, DropdownItem, MoreDotsIcon } from './ChartCard'

const ReactApexChart = lazy(() => import('react-apexcharts'))

interface MonthlyTargetProps {
  title?: string
  subtitle?: string
  percentage: number
  targetLabel?: string
  targetValue?: string | number
  salesLabel?: string
  salesValue?: string | number
  color?: string
}

export const MonthlyTarget = ({
  title = 'Monthly Target',
  subtitle = "Target you've set for each month",
  percentage,
  targetLabel = 'Target',
  targetValue,
  salesLabel = 'Revenue',
  salesValue,
  color = '#f97316' // Orange color
}: MonthlyTargetProps) => {
  const [isOpen, setIsOpen] = useState(false)

  const series = [percentage]

  const options: ApexOptions = {
    colors: [color],
    chart: {
      fontFamily: 'Outfit, sans-serif',
      type: 'radialBar',
      height: 280,
      sparkline: {
        enabled: true,
      },
    },
    plotOptions: {
      radialBar: {
        startAngle: -90,
        endAngle: 90,
        hollow: {
          size: '70%',
        },
        track: {
          background: '#E5E7EB',
          strokeWidth: '100%',
          margin: 5,
        },
        dataLabels: {
          name: {
            show: false,
          },
          value: {
            fontSize: '40px',
            fontWeight: '700',
            offsetY: -30,
            color: '#1F2937',
            formatter: function (val) {
              return val + '%'
            },
          },
        },
      },
    },
    fill: {
      type: 'solid',
      colors: [color],
    },
    stroke: {
      lineCap: 'round',
    },
    labels: ['Progress'],
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-gray-100">
      <div className="px-5 pt-5 bg-white shadow-sm rounded-2xl pb-8 sm:px-6 sm:pt-6">
        <div className="flex justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
            <p className="mt-1 text-gray-500 text-sm">{subtitle}</p>
          </div>
          <div className="relative">
            <button 
              className="text-gray-400 hover:text-gray-700 transition-colors"
              onClick={() => setIsOpen(!isOpen)}
            >
              <MoreDotsIcon />
            </button>
            <Dropdown isOpen={isOpen} onClose={() => setIsOpen(false)} className="w-40 p-2">
              <DropdownItem onClick={() => setIsOpen(false)}>View More</DropdownItem>
              <DropdownItem onClick={() => setIsOpen(false)}>Edit Target</DropdownItem>
            </Dropdown>
          </div>
        </div>

        <div className="relative mt-2">
          <Suspense fallback={<div className="h-[240px] flex items-center justify-center text-gray-400">Loading...</div>}>
            <ReactApexChart options={options} series={series} type="radialBar" height={240} />
          </Suspense>
          <span className="absolute left-1/2 -translate-x-1/2 -bottom-2 text-sm text-gray-500">
            {percentage >= 100 ? 'Target Achieved! 🎉' : `${100 - percentage}% to go`}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center justify-center gap-5 px-6 py-4 mt-2">
        <div>
          <p className="mb-1 text-center text-gray-500 text-sm">{targetLabel}</p>
          <p className="flex items-center justify-center gap-1 text-lg font-bold text-gray-800">
            {targetValue}
            <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          </p>
        </div>
        <div className="w-px h-10 bg-gray-200"></div>
        <div>
          <p className="mb-1 text-center text-gray-500 text-sm">{salesLabel}</p>
          <p className="flex items-center justify-center gap-1 text-lg font-bold text-gray-800">
            {salesValue}
            <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          </p>
        </div>
      </div>
    </div>
  )
}

export default MonthlyTarget
