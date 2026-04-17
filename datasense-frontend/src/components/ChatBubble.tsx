import { motion } from 'framer-motion'
import Markdown from 'react-markdown'
import type { ChatMessage } from '../types'
import DataChart from './DataChart'
import DataTable from './DataTable'
import './ChatBubble.css'

interface ChatBubbleProps {
  message: ChatMessage
}

const bubbleVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] }
  },
}

export default function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === 'user'
  const showChart = message.rawData && message.rawData.length > 0 &&
    message.chartType && ['bar', 'line', 'pie'].includes(message.chartType)

  return (
    <motion.div
      className={`chat-bubble ${isUser ? 'chat-bubble--user' : 'chat-bubble--assistant'}`}
      data-testid={`bubble-${message.id}`}
      variants={bubbleVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="chat-bubble__avatar">
        {isUser ? (
          <div className="avatar avatar--user" aria-label="用户">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
          </div>
        ) : (
          <div className="avatar avatar--ai" aria-label="AI">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M21 10.5h-1V7c0-1.1-.9-2-2-2h-3.5V4c0-.83-.67-1.5-1.5-1.5S11.5 3.17 11.5 4v1H8c-1.1 0-2 .9-2 2v3.5H5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5h1V17c0 1.1.9 2 2 2h3.5v1c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-1H18c1.1 0 2-.9 2-2v-3.5h1c.83 0 1.5-.67 1.5-1.5s-.67-1.5-1.5-1.5zM9.5 10.5c0-.55.45-1 1-1s1 .45 1 1-.45 1-1 1-1-.45-1-1zm4.75 4.75H9.75c-.41 0-.75-.34-.75-.75s.34-.75.75-.75h4.5c.41 0 .75.34.75.75s-.34.75-.75.75zm.25-3.75c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>
            </svg>
          </div>
        )}
      </div>

      <div className="chat-bubble__content">
        {message.loading ? (
          <div className="chat-bubble__loading" data-testid="loading-indicator">
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot"></span>
          </div>
        ) : (
          <>
            <div className="chat-bubble__text">
              {isUser ? (
                message.content
              ) : (
                <Markdown>{message.content || ''}</Markdown>
              )}
            </div>

            {message.sql && (
              <div className="chat-bubble__sql" data-testid="sql-block">
                <div className="sql-header">
                  <span className="sql-label">🔍 执行的 SQL</span>
                </div>
                <pre><code>{message.sql}</code></pre>
              </div>
            )}

            {/* 图表可视化 */}
            {showChart && (
              <DataChart
                chartType={message.chartType as 'bar' | 'line' | 'pie'}
                data={message.rawData!}
              />
            )}

            {/* 数据表格 — 当 chartType 为 table 或无图表类型时显示 */}
            {message.rawData && message.rawData.length > 0 && (!message.chartType || message.chartType === 'table') && (
              <DataTable data={message.rawData} />
            )}
          </>
        )}
      </div>
    </motion.div>
  )
}
