import React, { lazy, Suspense } from 'react';

const ReactApexChart = lazy(() => import('react-apexcharts'));

interface DataItem {
  label: string;
  value: number;
  color?: string;
}

interface HorizontalBarChartProps {
  data: DataItem[];
  title?: string;
  height?: number;
}

export const HorizontalBarChart: React.FC<HorizontalBarChartProps> = ({
  data,
  title,
  height = 200,
}) => {
  const colors = data.map((d, i) => d.color || ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'][i % 5]);

  const options: ApexCharts.ApexOptions = {
    chart: {
      type: 'bar',
      toolbar: { show: false },
      fontFamily: 'Outfit, Satoshi, sans-serif',
    },
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: '60%',
        borderRadius: 6,
        distributed: true,
      },
    },
    colors: colors,
    dataLabels: {
      enabled: true,
      formatter: (val: number) => val.toString(),
      style: {
        fontSize: '12px',
        fontWeight: 600,
        colors: ['#fff'],
      },
      offsetX: -10,
    },
    legend: { show: false },
    grid: {
      borderColor: '#f3f4f6',
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    xaxis: {
      categories: data.map((d) => d.label),
      labels: {
        style: {
          colors: '#64748b',
          fontSize: '12px',
        },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: {
          colors: '#1e293b',
          fontSize: '13px',
          fontWeight: 500,
        },
      },
    },
    tooltip: {
      enabled: true,
      theme: 'dark',
      style: {
        fontSize: '12px',
        fontFamily: 'Outfit, Satoshi, sans-serif',
      },
      y: {
        formatter: (val: number) => `${val}`,
      },
      marker: {
        show: false,
      },
    },
    states: {
      hover: {
        filter: {
          type: 'none',
        },
      },
      active: {
        filter: {
          type: 'none',
        },
      },
    },
  };

  const series = [
    {
      name: 'Value',
      data: data.map((d) => d.value),
    },
  ];

  return (
    <Suspense
      fallback={
        <div style={{ height }} className="bg-gray-100 animate-pulse rounded-lg" />
      }
    >
      {title && (
        <h3 className="text-base font-bold text-gray-900 mb-4">{title}</h3>
      )}
      <ReactApexChart
        options={options}
        series={series}
        type="bar"
        height={height}
      />
    </Suspense>
  );
};

export default HorizontalBarChart;
