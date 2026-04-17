import type { ChatRequest, DataSenseResponse } from '../types'

const API_BASE = '/api'

/**
 * 发送聊天消息到后端
 * @param message 用户输入的消息
 * @param database 可选的数据库名称
 */
export async function sendMessage(message: string, database?: string): Promise<DataSenseResponse> {
  const body: ChatRequest = { message, database }

  const response = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(`请求失败：${response.status} ${response.statusText}`)
  }

  return response.json()
}
