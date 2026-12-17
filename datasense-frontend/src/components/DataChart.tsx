import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import * as echarts from 'echarts/core'
import './DataChart.css'

interface DataChartProps {
  chartType: 'bar' | 'line' | 'pie'
  data: Record<string, unknown>[]
}

const AQUA_PALETTE = ['#18b5c8', '#14a68e', '#3b82f6', '#e5a93b', '#7c6ee6', '#ec78be']

export default function DataChart({ chartType, data }: DataChartProps) {
  const option = useMemo(() => {
    if (!data || data.length === 0) return null

    const keys = Object.keys(data[0])
    const categoryKey = keys[0]
    const valueKey = keys.length > 1 ? keys[1] : keys[0]

    const categories = data.map(row => String(row[categoryKey]))
    const values = data.map(row => Number(row[valueKey]) || 0)

    const baseOption: Record<string, unknown> = {
      backgroundColor: 'transparent',
      animation: false,
      tooltip: {
        trigger: chartType === 'pie' ? 'item' : 'axis',
        backgroundColor: '#ffffff',
        borderColor: '#d3f3f7',
        borderWidth: 1,
        textStyle: { color: '#151c22', fontSize: 12 },
        extraCssText: 'box-shadow: 0 10px 26px -12px rgba(15,40,56,0.22); border-radius: 12px;',
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '4%',
        top: '12%',
        containLabel: true,
      },
    }

    if (chartType === 'pie') {
      return {
        ...baseOption,
        color: AQUA_PALETTE,
        series: [
          {
            type: 'pie',
            radius: ['42%', '72%'],
            avoidLabelOverlap: true,
            itemStyle: {
              borderRadius: 8,
              borderColor: '#ffffff',
              borderWidth: 2.5,
            },
            label: {
              color: '#4b5a66',
              fontSize: 12,
              fontWeight: 500,
            },
            data: data.map(row => ({
              name: String(row[categoryKey]),
              value: Number(row[valueKey]) || 0,
            })),
          },
        ],
      }
    }

    return {
      ...baseOption,
      xAxis: {
        type: 'category',
        data: categories,
        boundaryGap: chartType === 'bar',
        axisLabel: { color: '#4b5a66', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(21,28,34,0.12)' } },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#8494a1', fontSize: 11 },
        splitLine: { lineStyle: { color: '#edf2f5', type: 'dashed' } },
      },
      series: [
        {
          type: chartType,
          data: values,
          smooth: chartType === 'line',
          symbolSize: chartType === 'line' ? 7 : undefined,
          areaStyle:
            chartType === 'line'
              ? {
                  color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: 'rgba(34, 184, 207, 0.34)' },
                    { offset: 1, color: 'rgba(34, 184, 207, 0.01)' },
                  ]),
                }
              : undefined,
          itemStyle: {
            color:
              chartType === 'line'
                ? '#18b5c8'
                : new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#22b8cf' },
                    { offset: 1, color: '#0f97a8' },
                  ]),
            borderRadius: chartType === 'bar' ? [8, 8, 2, 2] : undefined,
          },
          lineStyle: chartType === 'line' ? { width: 2.8, color: '#18b5c8' } : undefined,
        },
      ],
    }
  }, [chartType, data])

  if (!option) return null

  return (
    <div className="data-chart" data-testid="data-chart">
      <ReactECharts
        option={option}
        style={{ height: '240px', width: '100%' }}
        opts={{ renderer: 'canvas' }}
      />
    </div>
  )
}
