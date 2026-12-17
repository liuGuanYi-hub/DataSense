import { motion } from 'framer-motion'
import Markdown from 'react-markdown'
import type { ChatMessage } from '../types'
import DataChart from './DataChart'
import DataTable from './DataTable'
import { CopyButton, SixDotOrbit } from './FintechMotion'
import './ChatBubble.css'

interface ChatBubbleProps {
  message: ChatMessage
}

const bubbleVariants = {
  hidden: { opacity: 0, y: 12, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] as const },
  },
}

export default function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === 'user'
  const showChart =
    message.rawData &&
    message.rawData.length > 0 &&
    message.chartType &&
    ['bar', 'line', 'pie'].includes(message.chartType)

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
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
          </div>
        ) : (
          <div className="avatar avatar--ai" aria-label="AI">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" width="18" height="18">
              <path d="M3 17l6-6 4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="21" cy="7" r="1.5" fill="currentColor" />
            </svg>
          </div>
        )}
      </div>

      <div className="chat-bubble__content">
        {message.loading ? (
          <div className="chat-bubble__loading" data-testid="loading-indicator">
            <SixDotOrbit />
            <span className="chat-bubble__loading-text">正在生成 SQL 与数据洞察…</span>
          </div>
        ) : (
          <>
            <div className="chat-bubble__text">
              {isUser ? message.content : <Markdown>{message.content || ''}</Markdown>}
            </div>

            {message.sql && (
              <div className="chat-bubble__sql" data-testid="sql-block">
                <div className="sql-header">
                  <span className="sql-label">执行的 SQL</span>
                  <CopyButton text={message.sql} label="复制 SQL" okLabel="已复制" />
                </div>
                <pre>
                  <code>{message.sql}</code>
                </pre>
              </div>
            )}

            {showChart && (
              <DataChart
                chartType={message.chartType as 'bar' | 'line' | 'pie'}
                data={message.rawData!}
              />
            )}

            {message.rawData &&
              message.rawData.length > 0 &&
              (!message.chartType || message.chartType === 'table') && (
                <DataTable data={message.rawData} />
              )}
          </>
        )}
      </div>
    </motion.div>
  )
}
