import { exportToCSV, exportToExcel, formatExportData, printData } from '../utils/exportUtils'

export default function ExportOptions({ data, filename, onExport }) {
  const handleExport = async (format) => {
    try {
      const formattedData = formatExportData(data)

      if (format === 'csv') {
        exportToCSV(formattedData, filename + '.csv')
      } else if (format === 'excel') {
        await exportToExcel(formattedData, filename + '.xlsx')
      } else if (format === 'print') {
        printData(data, filename)
      }

      if (onExport) {
        onExport({ format, count: data.length, success: true })
      }
    } catch (error) {
      console.error('Export error:', error)
      if (onExport) {
        onExport({ format, error: error.message, success: false })
      }
    }
  }

  return (
    <div className="export-options">
      <h3>Export Data</h3>
      <div className="export-buttons">
        <button className="btn" onClick={() => handleExport('csv')}>
          📄 Export as CSV
        </button>
        <button className="btn" onClick={() => handleExport('excel')}>
          📊 Export as Excel
        </button>
        <button className="btn" onClick={() => handleExport('print')}>
          🖨️ Print
        </button>
      </div>
      <p className="text-muted">
        {data.length > 0 ? `Ready to export ${data.length} record${data.length !== 1 ? 's' : ''}` : 'No data available for export'}
      </p>
    </div>
  )
}
