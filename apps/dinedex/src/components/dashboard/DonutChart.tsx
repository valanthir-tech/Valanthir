import { lazy, Suspense } from 'react'
import type { ApexOptions } from 'apexcharts'

const ReactApexChart = lazy(() => import('react-apexcharts'))

interface DonutChartProps {
  title: string
  subtitle?: string
  data: { label: string; value: number; color: string }[]
  height?: number
}

export const DonutChart = ({
  title,
  subtitle,
  data,
  height = 200
}: DonutChartProps) => {
  const values = data.map(d => d.value)
  const labels = data.map(d => d.label)
  const colors = data.map(d => d.color)

  const total = values.reduce((sum, v) => sum + v, 0)

  const options: ApexOptions = {
    colors: colors,
    chart: {
      fontFamily: 'Outfit, sans-serif',
      type: 'donut',
      height: height,
    },
    labels: labels,
    legend: {
      show: false,
    },
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total',
              fontSize: '14px',
              color: '#6B7280',
              formatter: function () {
                return total.toLocaleString()
              },
            },
            value: {
              fontSize: '24px',
              fontWeight: '600',
              color: '#1F2937',
            },
          },
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      width: 0,
    },
    tooltip: {
      enabled: true,
      y: {
        formatter: function (val) {
          return val.toLocaleString()
        },
      },
    },
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        {subtitle && (
          <p className="mt-1 text-gray-500 text-sm">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center justify-center">
        <Suspense fallback={<div className="flex items-center justify-center text-gray-400" style={{ height }}>Loading...</div>}>
          <ReactApexChart options={options} series={values} type="donut" height={height} />
        </Suspense>
      </div>

      {/* Legend */}
      <div className="mt-4 space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm text-gray-600">{item.label}</span>
            </div>
            <span className="text-sm font-medium text-gray-800">{item.value.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default DonutChart
