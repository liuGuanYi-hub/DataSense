import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import ChatBubble from '../components/ChatBubble'
import type { ChatMessage } from '../types'

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: Record<string, unknown>) => {
      const { variants: _v, initial: _i, animate: _a, ...htmlProps } = props
      return <div {...htmlProps as React.HTMLAttributes<HTMLDivElement>}>{children as React.ReactNode}</div>
    },
  },
}))

// Mock ECharts to avoid canvas issues in jsdom
vi.mock('../components/DataChart', () => ({
  default: () => <div data-testid="data-chart">Chart Mock</div>,
}))

describe('ChatBubble', () => {
  const baseMessage: ChatMessage = {
    id: 'test-1',
    role: 'user',
    content: '查询所有用户',
    timestamp: new Date(),
  }

  it('应该渲染用户消息内容', () => {
    render(<ChatBubble message={baseMessage} />)
    expect(screen.getByText('查询所有用户')).toBeInTheDocument()
  })

  it('应该为用户消息添加 user 类名', () => {
    render(<ChatBubble message={baseMessage} />)
    const bubble = screen.getByTestId('bubble-test-1')
    expect(bubble.className).toContain('chat-bubble--user')
  })

  it('应该为 AI 消息添加 assistant 类名', () => {
    const aiMsg: ChatMessage = { ...baseMessage, id: 'test-2', role: 'assistant' }
    render(<ChatBubble message={aiMsg} />)
    const bubble = screen.getByTestId('bubble-test-2')
    expect(bubble.className).toContain('chat-bubble--assistant')
  })

  it('加载状态应该显示 loading indicator', () => {
    const loadingMsg: ChatMessage = { ...baseMessage, id: 'test-3', role: 'assistant', loading: true, content: '' }
    render(<ChatBubble message={loadingMsg} />)
    expect(screen.getByTestId('loading-indicator')).toBeInTheDocument()
  })

  it('有 SQL 时应该显示 SQL 代码块', () => {
    const sqlMsg: ChatMessage = {
      ...baseMessage,
      id: 'test-4',
      role: 'assistant',
      sql: 'SELECT * FROM users',
    }
    render(<ChatBubble message={sqlMsg} />)
    expect(screen.getByTestId('sql-block')).toBeInTheDocument()
    expect(screen.getByText('SELECT * FROM users')).toBeInTheDocument()
  })

  it('有 rawData + chartType=table 时应该显示数据表格', () => {
    const dataMsg: ChatMessage = {
      ...baseMessage,
      id: 'test-5',
      role: 'assistant',
      rawData: [{ name: 'Alice', age: 25 }],
      chartType: 'table',
    }
    render(<ChatBubble message={dataMsg} />)
    expect(screen.getByText('Alice')).toBeInTheDocument()
  })

  it('有 rawData + chartType=bar 时应该显示图表', () => {
    const chartMsg: ChatMessage = {
      ...baseMessage,
      id: 'test-6',
      role: 'assistant',
      rawData: [{ category: 'A', value: 100 }],
      chartType: 'bar',
    }
    render(<ChatBubble message={chartMsg} />)
    expect(screen.getByTestId('data-chart')).toBeInTheDocument()
  })
})
