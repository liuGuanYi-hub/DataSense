import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import ChatInput from '../components/ChatInput'

describe('ChatInput', () => {
  it('应该渲染输入框和发送按钮', () => {
    render(<ChatInput onSend={vi.fn()} />)
    expect(screen.getByTestId('chat-textarea')).toBeInTheDocument()
    expect(screen.getByTestId('send-button')).toBeInTheDocument()
  })

  it('输入内容后点击发送应调用 onSend', async () => {
    const onSend = vi.fn()
    const user = userEvent.setup()

    render(<ChatInput onSend={onSend} />)

    const textarea = screen.getByTestId('chat-textarea')
    await user.type(textarea, '测试消息')
    await user.click(screen.getByTestId('send-button'))

    expect(onSend).toHaveBeenCalledWith('测试消息')
  })

  it('空消息不应触发 onSend', async () => {
    const onSend = vi.fn()
    const user = userEvent.setup()

    render(<ChatInput onSend={onSend} />)
    await user.click(screen.getByTestId('send-button'))

    expect(onSend).not.toHaveBeenCalled()
  })

  it('disabled 状态下输入框和按钮应被禁用', () => {
    render(<ChatInput onSend={vi.fn()} disabled />)
    expect(screen.getByTestId('chat-textarea')).toBeDisabled()
    expect(screen.getByTestId('send-button')).toBeDisabled()
  })

  it('发送后应清空输入框', async () => {
    const user = userEvent.setup()
    render(<ChatInput onSend={vi.fn()} />)

    const textarea = screen.getByTestId('chat-textarea') as HTMLTextAreaElement
    await user.type(textarea, '测试')
    await user.click(screen.getByTestId('send-button'))

    expect(textarea.value).toBe('')
  })
})
