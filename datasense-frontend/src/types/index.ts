/**
 * DataSense 前端类型定义
 */

/** 发送给后端的聊天请求 */
export interface ChatRequest {
  message: string
  database?: string
}

/** 后端返回的统一响应 */
export interface DataSenseResponse {
  text: string
  sql?: string
  rawData?: Record<string, unknown>[]
  chartType?: 'bar' | 'line' | 'pie' | 'table'
}

/** 对话消息 */
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sql?: string
  rawData?: Record<string, unknown>[]
  chartType?: string
  timestamp: Date
  loading?: boolean
}
