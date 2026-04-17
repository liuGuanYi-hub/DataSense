import { useState, useRef, useEffect, useCallback } from 'react'
import ChatBubble from './components/ChatBubble'
import ChatInput from './components/ChatInput'
import DatabaseSelector from './components/DatabaseSelector'
import { sendMessage } from './services/api'
import type { ChatMessage } from './types'
import './App.css'

// 示例问题
const EXAMPLES = [
  { label: '数据概览', text: '数据库中有哪些表？' },
  { label: '业务分析', text: '最近一个月的订单总额是多少？' },
  { label: '趋势洞察', text: '按月统计销售趋势' },
  { label: '排名查询', text: '哪个产品的销量最高？' },
]

let messageIdCounter = 0
function nextId() {
  return `msg-${++messageIdCounter}`
}

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedDatabase, setSelectedDatabase] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 自动滚动到最新消息
  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current && typeof messagesEndRef.current.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const handleDatabaseChange = (database: string) => {
    setSelectedDatabase(database)
  }

  const handleSend = async (text: string) => {
    // 添加用户消息
    const userMsg: ChatMessage = {
      id: nextId(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    }

    // 添加 AI 占位消息（加载中）
    const aiMsgId = nextId()
    const loadingMsg: ChatMessage = {
      id: aiMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      loading: true,
    }

    setMessages(prev => [...prev, userMsg, loadingMsg])
    setIsLoading(true)

    try {
      const response = await sendMessage(text, selectedDatabase || undefined)

      // 替换加载消息为真实回复
      setMessages(prev =>
        prev.map(msg =>
          msg.id === aiMsgId
            ? {
                ...msg,
                content: response.text,
                sql: response.sql,
                rawData: response.rawData,
                chartType: response.chartType,
                loading: false,
              }
            : msg
        )
      )
    } catch (error) {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === aiMsgId
            ? {
                ...msg,
                content: `❌ 请求失败: ${error instanceof Error ? error.message : '未知错误'}`,
                loading: false,
              }
            : msg
        )
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleExampleClick = (text: string) => {
    handleSend(text)
  }

  return (
    <div className="app" data-testid="app">
      {/* 顶部导航栏 */}
      <header className="app-header">
        <div className="app-header__brand">
          <div className="app-header__logo">DS</div>
          <div>
            <div className="app-header__title">DataSense</div>
            <div className="app-header__subtitle">对话式 BI · 本地 AI 驱动</div>
          </div>
        </div>
        <div className="app-header__right">
          <DatabaseSelector
            selectedDatabase={selectedDatabase}
            onDatabaseChange={handleDatabaseChange}
          />
          <div className="app-header__status">
            <span className="status-dot"></span>
            Qwen2.5-7B 在线
          </div>
        </div>
      </header>

      {/* 消息列表 */}
      <div className="app-messages" data-testid="message-list">
        {messages.length === 0 ? (
          <div className="welcome" data-testid="welcome-screen">
            <div className="welcome__icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#fff" width="36" height="36">
                <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.49.49 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 00-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1115.6 12 3.611 3.611 0 0112 15.6z"/>
              </svg>
            </div>
            <h1 className="welcome__title">欢迎使用 DataSense</h1>
            <p className="welcome__desc">
              用自然语言查询您的数据库。AI 会自动分析您的问题，生成 SQL，并返回数据洞察。
            </p>
            <div className="welcome__examples">
              {EXAMPLES.map((ex, i) => (
                <button
                  key={i}
                  className="welcome__example"
                  onClick={() => handleExampleClick(ex.text)}
                >
                  <span>{ex.label}</span>
                  {ex.text}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map(msg => (
            <ChatBubble key={msg.id} message={msg} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 底部输入框 */}
      <ChatInput onSend={handleSend} disabled={isLoading} />
    </div>
  )
}

export default App
