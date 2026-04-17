import { describe, it, expect, vi, beforeEach } from 'vitest'
import { sendMessage } from '../services/api'

describe('API Service', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('应该发送 POST 请求到 /api/chat', async () => {
    const mockResponse = { text: 'AI 回复', sql: null, rawData: null, chartType: null }

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    })

    const result = await sendMessage('测试消息')

    expect(fetch).toHaveBeenCalledWith('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: '测试消息' }),
    })
    expect(result.text).toBe('AI 回复')
  })

  it('请求失败时应抛出异常', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
    })

    await expect(sendMessage('测试')).rejects.toThrow('请求失败')
  })
})
