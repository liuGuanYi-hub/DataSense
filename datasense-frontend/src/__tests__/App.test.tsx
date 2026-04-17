import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import App from '../App'

describe('App', () => {
  it('应该渲染主应用界面', () => {
    render(<App />)
    expect(screen.getByTestId('app')).toBeInTheDocument()
  })

  it('应该显示欢迎页面（无消息时）', () => {
    render(<App />)
    expect(screen.getByTestId('welcome-screen')).toBeInTheDocument()
    expect(screen.getByText('欢迎使用 DataSense')).toBeInTheDocument()
  })

  it('应该显示品牌标题', () => {
    render(<App />)
    expect(screen.getByText('DataSense')).toBeInTheDocument()
  })

  it('应该显示输入框', () => {
    render(<App />)
    expect(screen.getByTestId('chat-input')).toBeInTheDocument()
  })

  it('应该显示示例问题', () => {
    render(<App />)
    expect(screen.getByText('数据库中有哪些表？')).toBeInTheDocument()
  })
})
