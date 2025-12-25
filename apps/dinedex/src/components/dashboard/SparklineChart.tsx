import React, { lazy, Suspense } from 'react';

const ReactApexChart = lazy(() => import('react-apexcharts'));

interface SparklineChartProps {
  data: number[];
  color?: string;
  height?: number;
  width?: number | string;
}

const SparklineChart: React.FC<SparklineChartProps> = ({
  data,
  color = '#f97316',
  height = 24,
  width = '100%',
}) => {
  const options: ApexCharts.ApexOptions = {
    chart: {
      type: 'line',
      sparkline: {
        enabled: true,
      },
      animations: {
        enabled: true,
        speed: 500,
      },
    },
    stroke: {
      width: 2,
      curve: 'smooth',
    },
    colors: [color],
    tooltip: {
      enabled: false,
    },
  };

  const series = [
    {
      name: 'Value',
      data: data,
    },
  ];

  return (
    <Suspense fallback={<div style={{ height, width }} className="bg-gray-100 animate-pulse rounded" />}>
      <ReactApexChart
        options={options}
        series={series}
        type="line"
        height={height}
        width={width}
      />
    </Suspense>
  );
};

export default SparklineChart;
