import './DataTable.css'

interface DataTableProps {
  data: Record<string, unknown>[]
}

export default function DataTable({ data }: DataTableProps) {
  if (!data || data.length === 0) {
    return <div className="data-table__empty" data-testid="data-table-empty">暂无数据</div>
  }

  const columns = Object.keys(data[0])

  return (
    <div className="data-table" data-testid="data-table-component">
      <table>
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx}>
              {columns.map(col => (
                <td key={col}>{String(row[col] ?? '')}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="data-table__footer">
        共 {data.length} 条记录
      </div>
    </div>
  )
}
