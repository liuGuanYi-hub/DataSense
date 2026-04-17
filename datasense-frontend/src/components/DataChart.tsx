import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import * as echarts from 'echarts/core'
import './DataChart.css'

interface DataChartProps {
  chartType: 'bar' | 'line' | 'pie'
  data: Record<string, unknown>[]
}

export default function DataChart({ chartType, data }: DataChartProps) {
  const option = useMemo(() => {
    if (!data || data.length === 0) return null

    const keys = Object.keys(data[0])
    // 假设第一列为类别/X轴，第二列为数值/Y轴
    const categoryKey = keys[0]
    const valueKey = keys.length > 1 ? keys[1] : keys[0]

    const categories = data.map(row => String(row[categoryKey]))
    const values = data.map(row => Number(row[valueKey]) || 0)

    const baseOption: Record<string, unknown> = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: chartType === 'pie' ? 'item' : 'axis',
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        borderColor: '#1e293b',
        textStyle: { color: '#e2e8f0', fontSize: 13 },
      },
      grid: {
        left: '3%', right: '4%', bottom: '3%', top: '12%',
        containLabel: true,
      },
    }

    if (chartType === 'pie') {
      return {
        ...baseOption,
        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 8,
            borderColor: '#111827',
            borderWidth: 2,
          },
          label: {
            color: '#94a3b8',
            fontSize: 12,
          },
          data: data.map(row => ({
            name: String(row[categoryKey]),
            value: Number(row[valueKey]) || 0,
          })),
        }],
      }
    }

    // bar 或 line
    return {
      ...baseOption,
      xAxis: {
        type: 'category',
        data: categories,
        axisLabel: { color: '#94a3b8', fontSize: 11 },
        axisLine: { lineStyle: { color: '#1e293b' } },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#94a3b8', fontSize: 11 },
        splitLine: { lineStyle: { color: '#1e293b', type: 'dashed' } },
      },
      series: [{
        type: chartType,
        data: values,
        smooth: chartType === 'line',
        areaStyle: chartType === 'line' ? {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(99, 102, 241, 0.3)' },
            { offset: 1, color: 'rgba(99, 102, 241, 0.02)' },
          ]),
        } : undefined,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#6366f1' },
            { offset: 1, color: '#8b5cf6' },
          ]),
          borderRadius: chartType === 'bar' ? [6, 6, 0, 0] : undefined,
        },
        lineStyle: chartType === 'line' ? { width: 2.5, color: '#6366f1' } : undefined,
      }],
    }
  }, [chartType, data])

  if (!option) return null

  return (
    <div className="data-chart" data-testid="data-chart">
      <ReactECharts
        option={option}
        style={{ height: '280px', width: '100%' }}
        opts={{ renderer: 'canvas' }}
        theme="dark"
      />
    </div>
  )
}
