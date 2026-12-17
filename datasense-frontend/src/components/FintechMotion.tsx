import { useEffect, useRef, useState } from 'react'

/**
 * ScreenBench Free Motion: TextReveal (逐字波浪揭示)
 */
export function TextReveal({ text, className = '' }: { text: string; className?: string }) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setInView(true))
    return () => window.cancelAnimationFrame(id)
  }, [text])

  function replay() {
    setInView(false)
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setInView(true))
    })
  }

  return (
    <span
      className={`fn-trv ${inView ? 'is-in' : ''} ${className}`}
      onClick={replay}
      title="点击重播动效"
    >
      {Array.from(text).map((char, idx) => (
        <span key={`${char}-${idx}`} style={{ transitionDelay: `${idx * 20}ms` }}>
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  )
}

/**
 * ScreenBench Free Motion: AiThoughtPill (AI 思考流光胶囊)
 */
const DEFAULT_PHASES = [
  '解析自然语言语义…',
  '生成只读 SELECT SQL…',
  '✓ 冰青可视化看板已就绪',
]

export function AiThoughtPill({
  active = false,
  idleText = 'Qwen2.5-7B · 在线就绪',
  phases = DEFAULT_PHASES,
}: {
  active?: boolean
  idleText?: string
  phases?: string[]
}) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!active) return undefined
    const timer = window.setInterval(() => {
      setIndex(prev => (prev + 1) % phases.length)
    }, 1350)
    return () => window.clearInterval(timer)
  }, [active, phases.length])

  const items = active ? phases : [idleText]
  const currentIdx = active ? index % phases.length : 0

  return (
    <div className="fn-atp" role="status" aria-live="polite">
      <div className="fn-atp-in">
        <span className="fn-atp-dot" aria-hidden="true" />
        <div className="fn-atp-vp">
          <div
            className="fn-atp-tr"
            style={{ transform: `translateY(-${currentIdx * 16}px)` }}
          >
            {items.map((label, idx) => (
              <span key={`${label}-${idx}`}>{label}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function fallbackCopyText(value: string) {
  const textarea = document.createElement('textarea')
  textarea.value = value
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.top = '-9999px'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  try {
    document.execCommand('copy')
  } catch {
    // Ignore when execCommand is unavailable
  } finally {
    document.body.removeChild(textarea)
  }
}

/**
 * ScreenBench Free Motion: CopyButton (一键复制弹性按钮)
 */
export function CopyButton({
  text,
  label = '复制 SQL',
  okLabel = '已复制',
}: {
  text: string
  label?: string
  okLabel?: string
}) {
  const [copied, setCopied] = useState(false)
  const resetTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  async function handleCopy() {
    if (copied || !text) return

    let copiedByClipboardApi = false
    try {
      if (navigator.clipboard?.writeText) {
        await Promise.race([
          navigator.clipboard.writeText(text).then(() => {
            copiedByClipboardApi = true
          }),
          new Promise<void>(resolve => window.setTimeout(resolve, 120)),
        ])
      }
    } catch {
      // Fallback below for restricted clipboard contexts
    }

    if (!copiedByClipboardApi) {
      fallbackCopyText(text)
    }

    setCopied(true)
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current)
    }
    resetTimerRef.current = window.setTimeout(() => {
      setCopied(false)
      resetTimerRef.current = null
    }, 1800)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`fn-cp ${copied ? 'is-ok' : ''}`}
      aria-label={copied ? okLabel : label}
    >
      <span aria-hidden="true">{copied ? '✓' : '⧉'}</span>
      <span>{copied ? okLabel : label}</span>
    </button>
  )
}

/**
 * ScreenBench Free Motion: SixDotOrbit (六点轨道加载)
 */
export function SixDotOrbit() {
  return (
    <div className="fn-sdo" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5].map(i => (
        <i key={i} style={{ '--i': i } as React.CSSProperties} />
      ))}
    </div>
  )
}

/**
 * Aqua Fintech 冰青平滑面积迷你走势图 (SVG, 零外链依赖)
 */
export function AquaSparkline({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 46" className={className} width="100%" height="46" aria-hidden="true">
      <defs>
        <linearGradient id="fnSparkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22b8cf" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#22b8cf" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1="0" y1="12" x2="180" y2="12" stroke="#edf2f5" strokeDasharray="3 3" />
      <line x1="0" y1="28" x2="180" y2="28" stroke="#edf2f5" strokeDasharray="3 3" />
      <path
        d="M0 36 Q22 18 45 26 T90 22 T135 12 T180 8 L180 46 L0 46 Z"
        fill="url(#fnSparkGrad)"
      />
      <path
        d="M0 36 Q22 18 45 26 T90 22 T135 12 T180 8"
        stroke="#18b5c8"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="180" cy="8" r="3.5" fill="#18b5c8" />
    </svg>
  )
}
