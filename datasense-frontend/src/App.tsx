import { useState, useRef, useEffect, useCallback } from 'react'
import ChatBubble from './components/ChatBubble'
import ChatInput from './components/ChatInput'
import DatabaseSelector from './components/DatabaseSelector'
import { AiThoughtPill, AquaSparkline, TextReveal } from './components/FintechMotion'
import { sendMessage } from './services/api'
import { DEMO_DEFAULT_DB, queryDemoBi } from './services/demoBi'
import type { ChatMessage } from './types'
import './App.css'

const EXAMPLES = [
  { label: '数据概览', tag: 'Schema', text: '数据库中有哪些表？' },
  { label: '业务分析', tag: 'GMV', text: '最近一个月的订单总额是多少？' },
  { label: '趋势洞察', tag: 'Trend', text: '按月统计销售趋势' },
  { label: '排名查询', tag: 'Top SKU', text: '哪个产品的销量最高？' },
]

const METRIC_RANGES = ['近1月', '近3月', '近6月', '近1年'] as const

let messageIdCounter = 0
function nextId() {
  return `msg-${++messageIdCounter}`
}

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedDatabase, setSelectedDatabase] = useState<string | null>(null)
  const [demoMode, setDemoMode] = useState(false)
  const [activeRange, setActiveRange] = useState<(typeof METRIC_RANGES)[number]>('近6月')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current && typeof messagesEndRef.current.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({ behavior: 'auto', block: 'end' })
    }
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const handleDatabaseChange = useCallback((database: string) => {
    setSelectedDatabase(database)
  }, [])

  const enableDemoMode = useCallback(() => {
    setDemoMode(true)
    setSelectedDatabase(prev => prev || DEMO_DEFAULT_DB)
  }, [])

  const executeQuery = async (text: string, useDemoOverride?: boolean) => {
    const activeDemo = useDemoOverride ?? demoMode
    const userMsg: ChatMessage = {
      id: nextId(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    }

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
      const response = activeDemo
        ? await queryDemoBi(text, selectedDatabase || DEMO_DEFAULT_DB)
        : await sendMessage(text, selectedDatabase || undefined)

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
                content: `请求后端失败：${error instanceof Error ? error.message : '服务未启动'}。你可以点击顶部或控制台的「本地演示预览（免后端）」立即体验完整 NL2SQL 图表与表格洞察。`,
                loading: false,
              }
            : msg
        )
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleSend = (text: string) => {
    void executeQuery(text)
  }

  const handleExampleClick = (text: string) => {
    void executeQuery(text)
  }

  const handleStartDemoPreview = () => {
    enableDemoMode()
    void executeQuery('按月统计销售趋势', true)
  }

  return (
    <div className="fn-canvas">
      <div className="app" data-testid="app">
        {/* 顶部冰青磨砂导航栏 */}
        <header className="app-header">
          <div className="app-header__brand">
            <div className="app-header__logo" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.3">
                <path d="M4 17l5.5-5.5 4 4L20 9" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="20" cy="9" r="1.5" fill="currentColor" />
              </svg>
            </div>
            <div>
              <div className="app-header__title">DataSense</div>
              <div className="app-header__subtitle">冰青数据 · 对话式 BI 分析台</div>
            </div>
          </div>

          <div className="app-header__right">
            <DatabaseSelector
              selectedDatabase={selectedDatabase}
              onDatabaseChange={handleDatabaseChange}
              demoMode={demoMode}
              onEnableDemo={enableDemoMode}
            />
            {messages.length > 0 && (
              <button
                type="button"
                className="app-header__reset"
                onClick={() => setMessages([])}
              >
                返回概览
              </button>
            )}
            <AiThoughtPill
              active={isLoading}
              idleText={demoMode ? '本地演示 · 沙箱就绪' : 'Qwen2.5-7B · 在线'}
            />
          </div>
        </header>

        {/* 主内容与对话区 */}
        <div className="app-messages" data-testid="message-list">
          {messages.length === 0 ? (
            <div className="welcome" data-testid="welcome-screen">
              {/* ScreenBench Aqua Fintech 招牌深炭黑控制台主卡 (含金属扫光) */}
              <section className="fn-dark-console welcome__console">
                <div className="welcome__console-top">
                  <div className="welcome__console-copy">
                    <span className="welcome__eyebrow">
                      <TextReveal text="AQUA FINTECH · LOCAL NL2SQL" />
                    </span>
                    <h1 className="welcome__title">欢迎使用 DataSense</h1>
                    <p className="welcome__desc">
                      用自然语言查询您的数据库。AI 会自动分析您的问题，生成 SQL，并返回数据洞察。
                    </p>
                    <div className="welcome__cta-row">
                      <button
                        type="button"
                        className="welcome__demo-btn"
                        data-action="enter-demo"
                        onClick={handleStartDemoPreview}
                      >
                        {demoMode ? '直接生成月度洞察示例' : '本地演示预览（免后端）'}
                      </button>
                      {!demoMode && (
                        <button
                          type="button"
                          className="welcome__switch-btn"
                          onClick={enableDemoMode}
                        >
                          切换演示库
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="welcome__subgrid">
                    <div className="fn-sub-entry">
                      <div>
                        <b className="welcome__sub-title">
                          {selectedDatabase || (demoMode ? DEMO_DEFAULT_DB : '本地数据库')}
                        </b>
                        <span className="welcome__sub-desc">零外泄 · 只读沙箱</span>
                      </div>
                      <div className="fn-sub-badge" style={{ background: '#dff7fa', color: '#0f97a8' }}>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                          <ellipse cx="12" cy="5" rx="8" ry="3" />
                          <path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5" />
                          <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
                        </svg>
                      </div>
                    </div>
                    <div className="fn-sub-entry">
                      <div>
                        <b className="welcome__sub-title">SqlValidator 防护</b>
                        <span className="welcome__sub-desc">仅放行 SELECT 查询</span>
                      </div>
                      <div className="fn-sub-badge" style={{ background: '#e4f7ec', color: '#14a68e' }}>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 2l7 4v6c0 5-3.5 9-7 10-3.5-1-7-5-7-10V6l7-4z" />
                          <path d="M9 12l2 2 4-4" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 冰青数据核心指标 + 实时趋势预览行 */}
              <div className="welcome__metrics">
                <div className="fn-panel welcome__metric-card">
                  <div className="welcome__metric-head">
                    <div>
                      <span className="welcome__metric-label">本月订单总额（示例指标）</span>
                      <div className="welcome__metric-val-row">
                        <strong className="fn-num welcome__metric-val">¥485,834</strong>
                        <span className="fn-up">+12.8% ▲</span>
                      </div>
                    </div>
                    <span className="fn-tag">GMV 实时走势</span>
                  </div>
                  <AquaSparkline className="welcome__spark" />
                  <div className="welcome__ranges" role="group" aria-label="统计周期">
                    {METRIC_RANGES.map(range => (
                      <button
                        key={range}
                        type="button"
                        className={`welcome__range-pill ${activeRange === range ? 'is-active' : ''}`}
                        onClick={() => setActiveRange(range)}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="fn-panel welcome__metric-card welcome__metric-card--side">
                  <span className="welcome__metric-label">BI 解析管线健康度</span>
                  <div className="welcome__mini-stats">
                    <div className="welcome__mini-box">
                      <span>SQL 校验率</span>
                      <strong className="fn-dn">100% ✓</strong>
                    </div>
                    <div className="welcome__mini-box">
                      <span>平均响应</span>
                      <strong className="fn-num">360 ms</strong>
                    </div>
                    <div className="welcome__mini-box">
                      <span>支持图表</span>
                      <strong>折线 / 柱图 / 饼图</strong>
                    </div>
                    <div className="welcome__mini-box">
                      <span>当前模式</span>
                      <strong>{demoMode ? '本地演示' : 'API 联调'}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 个对话示例卡片 */}
              <div className="welcome__examples-head">
                <h2>快捷数据分析问题</h2>
                <span>点击任意卡片立即生成 SQL 与图表</span>
              </div>
              <div className="welcome__examples">
                {EXAMPLES.map((ex, i) => (
                  <button
                    key={i}
                    type="button"
                    className="welcome__example"
                    onClick={() => handleExampleClick(ex.text)}
                  >
                    <div className="welcome__example-top">
                      <span className="welcome__example-label">{ex.label}</span>
                      <span className="fn-tag">{ex.tag}</span>
                    </div>
                    <span className="welcome__example-text">{ex.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="app-messages__list">
              {messages.map(msg => (
                <ChatBubble key={msg.id} message={msg} />
              ))}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* 底部输入框 */}
        <ChatInput onSend={handleSend} disabled={isLoading} />
      </div>
    </div>
  )
}
