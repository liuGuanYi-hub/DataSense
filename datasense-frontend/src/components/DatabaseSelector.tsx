import { useEffect, useState } from 'react'
import './DatabaseSelector.css'

interface DatabaseSelectorProps {
  selectedDatabase: string | null
  onDatabaseChange: (database: string) => void
}

interface DatabaseInfo {
  databases: string[]
  defaultDatabase: string
}

export default function DatabaseSelector({ selectedDatabase, onDatabaseChange }: DatabaseSelectorProps) {
  const [databaseInfo, setDatabaseInfo] = useState<DatabaseInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/databases')
      .then(res => {
        if (!res.ok) {
          throw new Error('获取数据库列表失败')
        }
        return res.json()
      })
      .then(data => {
        setDatabaseInfo(data)
        // 默认选中 defaultDatabase
        if (!selectedDatabase && data.defaultDatabase) {
          onDatabaseChange(data.defaultDatabase)
        }
        setError(null)
      })
      .catch(err => {
        setError(err.message)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [selectedDatabase, onDatabaseChange])

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onDatabaseChange(e.target.value)
  }

  if (isLoading) {
    return (
      <div className="database-selector">
        <div className="database-selector__loading">加载中...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="database-selector">
        <div className="database-selector__error">❌ {error}</div>
      </div>
    )
  }

  if (!databaseInfo || databaseInfo.databases.length === 0) {
    return (
      <div className="database-selector">
        <div className="database-selector__empty">无可用数据库</div>
      </div>
    )
  }

  return (
    <div className="database-selector">
      <label className="database-selector__label" htmlFor="database-select">
        📊 数据库:
      </label>
      <select
        id="database-select"
        className="database-selector__select"
        value={selectedDatabase || ''}
        onChange={handleChange}
      >
        {databaseInfo.databases.map(db => (
          <option key={db} value={db}>
            {db}
          </option>
        ))}
      </select>
      <span className="database-selector__current">
        {selectedDatabase === databaseInfo.defaultDatabase && ' (默认)'}
      </span>
    </div>
  )
}
