import { useEffect, useState } from 'react'
import { DEMO_DATABASES, DEMO_DEFAULT_DB } from '../services/demoBi'
import './DatabaseSelector.css'

interface DatabaseSelectorProps {
  selectedDatabase: string | null
  onDatabaseChange: (database: string) => void
  demoMode?: boolean
  onEnableDemo?: () => void
}

interface DatabaseInfo {
  databases: string[]
  defaultDatabase: string
}

const DEMO_INFO: DatabaseInfo = {
  databases: DEMO_DATABASES,
  defaultDatabase: DEMO_DEFAULT_DB,
}

export default function DatabaseSelector({
  selectedDatabase,
  onDatabaseChange,
  demoMode = false,
  onEnableDemo,
}: DatabaseSelectorProps) {
  const [databaseInfo, setDatabaseInfo] = useState<DatabaseInfo | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (demoMode) return undefined

    let cancelled = false
    const startTimer = window.setTimeout(() => {
      if (!cancelled) setIsLoading(true)
    }, 0)

    fetch('/api/databases')
      .then(res => {
        if (!res.ok) {
          throw new Error('后端未连接')
        }
        return res.json()
      })
      .then(data => {
        if (cancelled) return
        setDatabaseInfo(data)
        if (!selectedDatabase && data.defaultDatabase) {
          onDatabaseChange(data.defaultDatabase)
        }
        setError(null)
      })
      .catch(err => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : '后端未连接')
      })
      .finally(() => {
        window.clearTimeout(startTimer)
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
      window.clearTimeout(startTimer)
    }
  }, [demoMode, selectedDatabase, onDatabaseChange])

  const activeInfo = demoMode ? DEMO_INFO : databaseInfo
  const activeDb = selectedDatabase || (demoMode ? DEMO_DEFAULT_DB : '')

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onDatabaseChange(e.target.value)
  }

  if (!demoMode && isLoading && !activeInfo) {
    return (
      <div className="database-selector">
        <div className="database-selector__loading">探测数据源…</div>
      </div>
    )
  }

  if (!demoMode && error) {
    return (
      <div className="database-selector database-selector--offline">
        <span className="database-selector__error">离线待连</span>
        {onEnableDemo && (
          <button
            type="button"
            className="database-selector__demo-btn"
            onClick={onEnableDemo}
          >
            切演示库
          </button>
        )}
      </div>
    )
  }

  if (!activeInfo || activeInfo.databases.length === 0) {
    return (
      <div className="database-selector">
        <div className="database-selector__empty">无可用库</div>
      </div>
    )
  }

  return (
    <div className="database-selector">
      <label className="database-selector__label" htmlFor="database-select">
        库:
      </label>
      <select
        id="database-select"
        className="database-selector__select"
        value={activeDb}
        onChange={handleChange}
      >
        {activeInfo.databases.map(db => (
          <option key={db} value={db}>
            {db}
          </option>
        ))}
      </select>
      {activeDb === activeInfo.defaultDatabase && (
        <span className="database-selector__current">{demoMode ? '演示' : '默认'}</span>
      )}
    </div>
  )
}
